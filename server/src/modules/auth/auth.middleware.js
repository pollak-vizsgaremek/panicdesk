import jwt from "jsonwebtoken";
import AppError from "../../utils/app.error.js";

const authenticate = (req, _res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new AppError(
      401,
      "ACCESS_TOKEN_REQUIRED",
      "Server: Bejelentkezés szükséges.",
    );
  }

  const accessToken = authHeader.split(" ")[1];

  if (!accessToken) {
    throw new AppError(
      401,
      "ACCESS_TOKEN_REQUIRED",
      "Server: Hiányzó access token.",
    );
  }

  try {
    const decoded = jwt.verify(accessToken, process.env.ACCESS_TOKEN_SECRET, {
      algorithms: ["HS256"],
      issuer: process.env.JWT_ISSUER,
    });

    if (decoded.tokenType !== "access") {
      throw new AppError(
        401,
        "INVALID_ACCESS_TOKEN",
        "Server: Érvénytelen access token.",
      );
    }

    req.user = {
      id: decoded.sub,
      email: decoded.email,
      role: decoded.role,
    };

    next();
  } catch (error) {
    const code = (error.name = "TokenExpiredError"
      ? "TOKEN_EXPIRED"
      : "INVALID_TOKEN");

    next(
      new AppError(
        401,
        code,
        "Server: Az access token érvénytelen vagy lejárt.",
      ),
    );
  }
};

const authorize = (...allowedRoles) => {
  return (req, _res, next) => {
    if (!req.user) {
      return next(
        new AppError(
          401,
          "UNAUTHENTICATED",
          "Server: Bejelentkezés szükséges.",
        ),
      );
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(
          403,
          "FORBIDDEN",
          "Server: Nincs jogosultságod ehhez a művelethez.",
        ),
      );
    }

    next();
  };
};

export default { authenticate, authorize };

// auth.middleware.js
// Ez a middleware fogja ellenőrizni az access tokeneket.

// Feladatai:
// 1. Megkeresi az Authorization fejlécet.
// 2. Ellenőrzi, hogy Bearer token érkezett-e.
// 3. Ellenőrzi a JWT aláírását.
// 4. Ellenőrzi az algoritmust és az issuert.
// 5. Ellenőrzi a token típusát.
// 6. Beállítja a felhasználót a req.user objektumba.

// authenticate: Megállapítja, hogy ki a felhasználó.
// authorize: Ellenőrzi, hogy milyen műveletet végezhet.
