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

    const createdUser = result.rows[0];
    const { accessToken, refreshToken } = await createTokenPair(
      pool,
      createdUser,
    );

    return {
      user: {
        id: createdUser.id,
        name: createdUser.name,
        email: createdUser.email,
        role: createdUser.role,
      },
      accessToken,
      refreshToken,
    };
  } catch (error) {
    // versenyhelyzet: két egyidejű regisztráció ugyanarra az e-mailre (PostgreSQL unique violation)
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
    return null;
  }

  const user = result.rows[0];

  const isPasswordValid = await bcrypt.compare(password, user.password_hash);

  if (!isPasswordValid) {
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
};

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

  // Új access token generálása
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
