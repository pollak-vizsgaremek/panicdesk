// ProtectedRoute.jsx – védett oldalak
// Ez biztosítja, hogy csak bejelentkezett felhasználó férhessen hozzá a védett oldalakhoz.

import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../../hooks/useAuth";

export default function ProtectedRoute({ allowedRoles }) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  // Megvárjuk a session ellenőrzését
  if (isLoading) {
    return <p>Betöltés...</p>;
  }

  // Nincs bejelentkezve
  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location, message: "A folytatáshoz jelentkezz be." }}
      />
    );
  }

  // Szerepkör ellenőrzés
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

// Az Outlet a React Router beépített komponense. Ide rendereli a védett route-ok gyermekelemeit.

// Például:
// - Bejelentkezés nélkül nem érhető el az admin dashboard.
// - USER szerepkörrel nem érhető el az admin felhasználókezelés.
// - ADMIN szerepkörrel elérhetők az adminisztrációs oldalak.
// Fontos: ez frontend oldali védelem. A backend route-jain is kötelező az authenticate és az authorize middleware használata.
