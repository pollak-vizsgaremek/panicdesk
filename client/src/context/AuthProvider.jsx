// A Context segítségével bármelyik komponensből elérheted:
// - Be van-e jelentkezve a felhasználó.
// - Ki a bejelentkezett felhasználó.
// - Mi a felhasználó szerepköre.
// - Hogyan lehet bejelentkezni.
// - Hogyan lehet kijelentkezni.

import { useEffect, useState } from "react";
import { refreshAccessToken, setAccessToken } from "../api/api.js";
import { AuthContext } from "./AuthContext.js";

const API_URL = import.meta.env.VITE_API_URL;

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Alkalmazás indulásakor session visszaállítása
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const data = await refreshAccessToken();

        if (data) {
          setUser(data.user);
        }
      } catch (error) {
        console.error("Client: Session restore error:", error);
        setAccessToken(null);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    restoreSession();
  }, []);

  // Eseményfigyelő
  // Így ha egy API-kérés során a refresh token már nem használható, a Context is kijelentkezteti a felhasználót.
  useEffect(() => {
    const handleSessionExpired = () => {
      setUser(null);
    };

    window.addEventListener("auth:expired", handleSessionExpired);

    return () => {
      window.removeEventListener("auth:expired", handleSessionExpired);
    };
  }, []);

  // REGISTER
  const register = async ({ name, email, password, passwordConfirm }) => {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        name,
        email,
        password,
        passwordConfirm,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      // throw new Error(data.message || "Client: Sikertelen regisztráció");
      const error = new Error(data.message || "Sikertelen regisztráció.");

      error.errors = data.errors || {};

      throw error;
    }

    setAccessToken(data.accessToken);
    setUser(data.user);

    return data;
  };

  // LOGIN
  const login = async ({ email, password }) => {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        email,
        password,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      // throw new Error(data.message || "Client: Sikertelen bejelentkezés");
      const error = new Error(data.message || "Sikertelen bejelentkezés.");

      error.errors = data.errors || {};

      throw error;
    }

    setAccessToken(data.accessToken);
    setUser(data.user);

    return data;
  };

  // LOGOUT
  const logout = async () => {
    try {
      await fetch(`${API_URL}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  };

  const value = {
    user,
    isLoading,
    isAuthenticated: Boolean(user),
    register,
    login,
    logout,
  };

  return <AuthContext value={value}>{children}</AuthContext>;
}

////////////////////////////////////////////////////////////////////////
// useEffect(() => {
//   const restoreSession = async () => {
//     const data = await refreshAccessToken();

//     if (data) {
//       setUser(data.user);
//     }
//   };

//   restoreSession();
// }, []);

// Amikor a felhasználó újratölti az oldalt:
// 1. A React Context újra létrejön.
// 2. A user kezdetben null.
// 3. Meghívódik a /auth/refresh.
// 4. A böngésző automatikusan elküldi a refresh cookie-t.
// 5. A backend ellenőrzi a tokent.
// 6. Visszaküldi az új access tokent és a felhasználót.
// 7. A Context beállítja a felhasználót.
////////////////////////////////////////////////////////////////////////
