import authService from "./auth.service.js";
import { validateRegistration, validateLogin } from "./auth.validation.js";

import jwt from "jsonwebtoken";

const REFRESH_COOKIE_NAME = "refreshToken";

const getRefreshCookieOptions = () => {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production", // NODE_ENV: development - false
    sameSite: process.env.COOKIE_SAME_SITE || "lax",
    path: "/",
  };
};

const setRefreshCookie = (res, refreshToken) => {
  const decoded = jwt.decode(refreshToken);

  res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
    ...getRefreshCookieOptions(),
    expires: new Date(decoded.exp * 1000),
  });
};

const register = async (req, res) => {
  const { name, email, password, passwordConfirm } = req.body;

  const errors = validateRegistration({
    name,
    email,
    password,
    passwordConfirm,
  });

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ errors });
  }

  try {
    const user = await authService.register({
      name,
      email,
      password,
    });

    res.status(201).json({
      message: "Server: Sikeres regisztráció.",
      user: user,
    });
  } catch (error) {
    // terminálba írja
    console.error(
      "Server: Hiba történt a felhasználó regisztrációjánál:",
      error,
    );

    // frontendre küldi
    res.status(error.statusCode || 500).json({
      message: error.statusCode
        ? error.message
        : "Server: Adatbázis-hiba történt.",
    });
  }
};

const login = async (req, res) => {
  const { email, password } = req.body;

  const errors = validateLogin({
    email,
    password,
  });

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ errors });
  }

  try {
    const result = await authService.login({ email, password });

    if (!result) {
      return res.status(401).json({
        message: "Server: Hibás email cím vagy jelszó.",
      });
    }

    setRefreshCookie(res, result.refreshToken);

    res.status(200).json({
      message: "Server: Sikeres bejelentkezés.",
      user: result.user,
      accessToken: result.accessToken,
    });
  } catch (error) {
    console.error(
      "Server: Hiba történt a felhasználó bejelentkezésénél",
      error,
    );

    res.status(500).json({
      message: "Server: Adatbázis-hiba történt.",
    });
  }
};

const refresh = async (req, res, next) => {
  const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];

  try {
    const result = await authService.refresh(refreshToken);

    // Oldal frissítésekor új tokeneket generál és kidob az oldal, ez most nem kell
    // setRefreshCookie(res, result.refreshToken);

    res.status(200).json({
      message: "Server: Tokenek sikeresen frissítve.",
      user: result.user,
      accessToken: result.accessToken,
    });
  } catch (error) {
    next(error);
  }
};

const logout = async (req, res, next) => {
  const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];

  try {
    await authService.logout(refreshToken);

    res.clearCookie(REFRESH_COOKIE_NAME, getRefreshCookieOptions());

    res.status(200).json({
      message: "Server: Sikeres kijelentkezés.",
    });
  } catch (error) {
    next(error);
  }
};

export default {
  register,
  login,
  refresh,
  logout,
};

// auth.controller.js
// A controller feladata a HTTP-kérések és válaszok kezelése.

// Fontos: a hibákat next(error) segítségével továbbítjuk a központi error middleware-nek.
// Így nem kell minden controllerben külön hibakezelési logikát írni.

// A cookie beállítását is külön segédfüggvénybe szervezzük.

// Miért nem küldjük vissza a refresh tokent JSON-ban?
// Mert az HttpOnly cookie biztonságosabban kezeli a tokent: a frontend JavaScript nem tudja kiolvasni.
// A böngésző automatikusan elküldi a megfelelő kéréseknél.
