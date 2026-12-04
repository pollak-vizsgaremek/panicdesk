import pool from "../../config/database.js";
import AppError from "../../utils/app.error.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "node:crypto";

import { generateAccessToken, generateRefreshToken } from "./auth.tokens.js";

const hashToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

const saveRefreshToken = async (client, userId, refreshToken) => {
  const decoded = jwt.decode(refreshToken);

  if (!decoded || typeof decoded.exp !== "number") {
    throw new AppError(
      500,
      "TOKEN_GENERATION_FAILED",
      "Server: Nem sikerült létrehozni a refresh tokent.",
    );
  }

  const tokenHash = hashToken(refreshToken);
  const expiresAt = new Date(decoded.exp * 1000);

  await client.query(
    `
      INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
      VALUES ($1, $2, $3)
    `,
    [userId, tokenHash, expiresAt],
  );
};

// Új access és refresh tokenek létrehozása
const createTokenPair = async (client, user) => {
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  await saveRefreshToken(client, user.id, refreshToken);

  return { accessToken, refreshToken };
};

const register = async ({ name, email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();

  const existing = await pool.query(
    `
      SELECT id
      FROM users
      WHERE email = $1
    `,
    [normalizedEmail],
  );

  if (existing.rows.length > 0) {
    throw new AppError(
      409,
      "EMAIL_IN_USE",
      "Server: Ez az e-mail cím már használatban van.",
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);

  try {
    const result = await pool.query(
      `
        INSERT INTO users (name, email, password_hash)
        VALUES ($1, $2, $3)
        RETURNING id, name, email, role, created_at
      `,
      [name, normalizedEmail, passwordHash],
    );

    return result.rows[0];
  } catch (error) {
    // versenyhelyzet: két egyidejű regisztráció ugyanarra az e-mailre :) (PostgreSQL unique violation)
    if (error.code === "23505") {
      throw new AppError(
        409,
        "EMAIL_IN_USE",
        "Server: Ez az e-mail cím már használatban van.",
      );
    }

    throw error;
  }
};

const login = async ({ email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();

  const result = await pool.query(
    `
      SELECT id, name, email, password_hash, role
      FROM users
      WHERE email = $1
    `,
    [normalizedEmail],
  );

  if (result.rows.length === 0) {
    // throw new AppError(
    //   401,
    //   "INVALID_CREDENTIALS",
    //   "Server: Hibás e-mail cím vagy jelszó.",
    // );
    return null;
  }

  const user = result.rows[0];

  const isPasswordValid = await bcrypt.compare(password, user.password_hash);

  if (!isPasswordValid) {
    // throw new AppError(
    //   401,
    //   "INVALID_CREDENTIALS",
    //   "Server: Hibás e-mail cím vagy jelszó.",
    // );
    return null;
  }

  const { accessToken, refreshToken } = await createTokenPair(pool, user);

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    accessToken,
    refreshToken,
  };

  // vagy
  // const tokens = await createTokenPair(pool, user);
  // const { password_hash, ...safeUser } = user;

  // return {
  //   user: safeUser,
  //   ...tokens,
  // };
};

// const refresh = async (refreshToken) => {
//   if (!refreshToken) {
//     throw new AppError(
//       401,
//       "REFRESH_TOKEN_REQUIRED",
//       "Server: Hiányzó refresh token.",
//     );
//   }

//   let decoded;

//   try {
//     decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET, {
//       algorithms: ["HS256"],
//       issuer: process.env.JWT_ISSUER,
//     });
//   } catch {
//     throw new AppError(
//       401,
//       "INVALID_REFRESH_TOKEN",
//       "Server: Érvénytelen vagy lejárt refresh token.",
//     );
//   }

//   if (decoded.tokenType !== "refresh") {
//     throw new AppError(
//       401,
//       "INVALID_REFRESH_TOKEN",
//       "Server: Érvénytelen refresh token.",
//     );
//   }

//   const tokenHash = hashToken(refreshToken);

//   const client = await pool.connect();

//   try {
//     await client.query("BEGIN");

//     // Meglévő, aktív refresh token keresése
//     const tokenResult = await client.query(
//       `
//         SELECT id, user_id
//         FROM refresh_tokens
//         WHERE token_hash = $1
//           AND user_id = $2
//           AND revoked_at IS NULL
//           AND expires_at > now()
//         FOR UPDATE
//       `,
//       [tokenHash, decoded.sub],
//     );

//     if (tokenResult.rows.length === 0) {
//       throw new AppError(
//         401,
//         "INVALID_REFRESH_TOKEN",
//         "Server: A refresh token érvénytelen vagy visszavonták.",
//       );
//     }

//     // Felhasználó keresése
//     const userResult = await client.query(
//       `
//         SELECT id, name, email, role
//         FROM users
//         WHERE id = $1
//       `,
//       [decoded.sub],
//     );

//     if (userResult.rows.length === 0) {
//       throw new AppError(
//         401,
//         "USER_NOT_FOUND",
//         "Server: A felhasználó nem található.",
//       );
//     }

//     const user = userResult.rows[0];
//     const tokenID = tokenResult.rows[0].id;

//     // Régi refresh token visszavonása
//     await client.query(
//       `
//         UPDATE refresh_tokens
//         SET revoked_at = now()
//         WHERE id = $1
//       `,
//       [tokenID],
//     );

//     // Új tokenpár létrehozása és mentése
//     const tokens = await createTokenPair(client, user);

//     await client.query("COMMIT");

//     return {
//       user,
//       ...tokens,
//     };
//   } catch (error) {
//     await client.query("ROLLBACK");
//     throw error;
//   } finally {
//     client.release();
//   }
// };

const refresh = async (refreshToken) => {
  if (!refreshToken) {
    throw new AppError(
      401,
      "REFRESH_TOKEN_REQUIRED",
      "Server: Hiányzó refresh token.",
    );
  }

  let decoded;

  try {
    decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET, {
      algorithms: ["HS256"],
      issuer: process.env.JWT_ISSUER,
    });
  } catch {
    throw new AppError(
      401,
      "INVALID_REFRESH_TOKEN",
      "Server: Érvénytelen vagy lejárt refresh token.",
    );
  }

  if (decoded.tokenType !== "refresh") {
    throw new AppError(
      401,
      "INVALID_REFRESH_TOKEN",
      "Server: Érvénytelen refresh token.",
    );
  }

  const tokenHash = hashToken(refreshToken);

  // Meglévő, aktív refresh token és felhasználó keresése
  const result = await pool.query(
    `
      SELECT
        users.id,
        users.name,
        users.email,
        users.role
      FROM refresh_tokens
      INNER JOIN users ON users.id = refresh_tokens.user_id
      WHERE refresh_tokens.token_hash = $1
        AND refresh_tokens.user_id = $2
        AND refresh_tokens.revoked_at IS NULL
        AND refresh_tokens.expires_at > now()
    `,
    [tokenHash, decoded.sub],
  );

  if (result.rows.length === 0) {
    throw new AppError(
      401,
      "INVALID_REFRESH_TOKEN",
      "Server: A refresh token érvénytelen vagy visszavonták.",
    );
  }

  const user = result.rows[0];

  // Csak új access token generálása
  const accessToken = generateAccessToken(user);

  return {
    user,
    accessToken,
  };
};

const logout = async (refreshToken) => {
  if (!refreshToken) return;

  const tokenHash = hashToken(refreshToken);

  await pool.query(
    `
      UPDATE refresh_tokens
      SET revoked_at = now()
      WHERE token_hash = $1
        AND revoked_at IS NULL
    `,
    [tokenHash],
  );
};

export default {
  register,
  login,
  refresh,
  logout,
};

// Hogyan működik a refresh token rotation?

// Ez a rendszer egyik fontos biztonsági eleme.
// 1. Login
//    - Felhasználó ellenőrzése.
//    - Access token generálása.
//    - Refresh token generálása.
//    - Refresh token SHA-256 hash-ének mentése az adatbázisba.
//    - Mindkét token visszaadása.

// 2. Access token lejár
//    - A frontend elküldi a refresh tokent a /auth/refresh végpontra.

// 3. Refresh ellenőrzése
//    - JWT aláírás ellenőrzése.
//    - Lejárat ellenőrzése.
//    - Token típusának ellenőrzése.
//    - Hash alapján adatbázis-rekord keresése.
//    - Visszavonás ellenőrzése.

// 4. Rotation
//    - Régi refresh token visszavonása.
//    - Új access token generálása.
//    - Új refresh token generálása.
//    - Új refresh token hash-ének mentése.

// 5. Logout
//    - A refresh token revoked_at mezője kitöltésre kerül, így többé nem használható.

// A rotation műveletet tranzakcióba van.
// Ez azért fontos, mert ha az új token mentése sikertelen, a régi token visszavonása is visszagörgetésre kerül.

// Fontos biztonsági megjegyzések
// - A refresh tokent lehetőleg HttpOnly, Secure, SameSite cookie-ban tárold, ne localStorage-ban.
// - Az access token rövid lejáratú legyen, például 15 perc.
// - A refresh token lehet hosszabb életű, például 7 nap.
// - Az access és refresh tokenhez külön titkos kulcsot használj.
// - A két secret legyen megfelelően hosszú és véletlenszerű.
// - A JWT_ISSUER legyen minden tokennél ugyanaz, és legyen beállítva az .env fájlban.

// Egy fontos kiegészítés: a fenti register csak regisztrál, nem jelentkezteti be automatikusan a felhasználót.
// A login és refresh viszont már tokenpárt ad vissza.
