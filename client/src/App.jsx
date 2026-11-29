import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router";
import MainLayout from "./layouts/MainLayout.jsx";
import AuthProvider from "./context/AuthProvider.jsx";
import ProtectedRoute from "./components/ProtectedRoute/ProtectedRoute.jsx";

// FONTOS: első betöltésnél amikor nincs tartalom akkor írja ki a Loading... szöveget, amikor átnavigálunk máshova utána már nem fogja kiírni a Loading... szöveget, a React elepértelmezett viselkedése, hogy az előző oldalt tartja meg amíg be nem töltődik az új oldal, ez jobb UX, mert nincs villogó Loadning... képernyő.

const LoginPage = lazy(() => import("./pages/LoginPage/LoginPage.jsx"));
const RegisterPage = lazy(
  () => import("./pages/RegisterPage/RegisterPage.jsx"),
);
const HomePage = lazy(() => import("./pages/HomePage/HomePage.jsx"));
const TicketsPage = lazy(() => import("./pages/TicketsPage/TicketsPage.jsx"));
const NewTicketPage = lazy(
  () => import("./pages/NewTicketPage/NewTicketPage.jsx"),
);
const TicketDetailPage = lazy(
  () => import("./pages/TicketDetailPage/TicketDetailPage.jsx"),
);
const AdminDashboardPage = lazy(
  () => import("./pages/AdminDashboardPage/AdminDashboardPage.jsx"),
);
const AdminUsersPage = lazy(
  () => import("./pages/AdminUsersPage/AdminUsersPage.jsx"),
);

// const LoginPage = lazy(
//   () =>
//     new Promise((resolve) =>
//       setTimeout(() => resolve(import("./pages/LoginPage/LoginPage")), 1500),
//     ),
// );

// const RegisterPage = lazy(
//   () =>
//     new Promise((resolve) =>
//       setTimeout(
//         () => resolve(import("./pages/RegisterPage/RegisterPage")),
//         1500,
//       ),
//     ),
// );

// const HomePage = lazy(
//   () =>
//     new Promise((resolve) =>
//       setTimeout(() => resolve(import("./pages/HomePage/HomePage")), 1500),
//     ),
// );

// const TicketsPage = lazy(
//   () =>
//     new Promise((resolve) =>
//       setTimeout(
//         () => resolve(import("./pages/TicketsPage/TicketsPage")),
//         1500,
//       ),
//     ),
// );

// const NewTicketPage = lazy(
//   () =>
//     new Promise((resolve) =>
//       setTimeout(
//         () => resolve(import("./pages/NewTicketPage/NewTicketPage")),
//         1500,
//       ),
//     ),
// );

// const TicketDetailPage = lazy(
//   () =>
//     new Promise((resolve) =>
//       setTimeout(
//         () => resolve(import("./pages/TicketDetailPage/TicketDetailPage")),
//         1500,
//       ),
//     ),
// );

// const AdminDashboardPage = lazy(
//   () =>
//     new Promise((resolve) =>
//       setTimeout(
//         () => resolve(import("./pages/AdminDashboardPage/AdminDashboardPage")),
//         1500,
//       ),
//     ),
// );

// const AdminUsersPage = lazy(
//   () =>
//     new Promise((resolve) =>
//       setTimeout(
//         () => resolve(import("./pages/AdminUsersPage/AdminUsersPage")),
//         1500,
//       ),
//     ),
// );

const loadingStyle = {
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  minHeight: "100vh",
  fontSize: "2.6rem",
};

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={<p style={loadingStyle}>Loading...</p>}>
          <Routes>
            {/* PUBLIC ROUTES */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* BEJELENTKEZETT FELHASZNÁLÓK */}
            <Route element={<ProtectedRoute />}>
              <Route element={<MainLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/jegyek" element={<TicketsPage />} />
                <Route path="/jegy-letrehozasa" element={<NewTicketPage />} />
                <Route path="/jegyek/:id" element={<TicketDetailPage />} />

                {/* ADMIN ROUTES */}
                <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
                  <Route
                    path="/admin-dashboard"
                    element={<AdminDashboardPage />}
                  />
                  <Route path="/admin-users" element={<AdminUsersPage />} />
                </Route>
              </Route>
            </Route>
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  );
}
