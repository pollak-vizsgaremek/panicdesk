import { Link, useNavigate } from "react-router";
import { IoMdPower } from "react-icons/io";

import { useAuth } from "../../hooks/useAuth";

import logo from "../../assets/panic_desk_logo.png";
import styles from "./Header.module.css";
// import SessionTimer from "../SessionTimer/SessionTimer";

export default function Header() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Logout error", error);
    } finally {
      navigate("/login", {
        replace: true,
        state: { message: "Sikeresen kijelentkeztél" },
      });
    }
  };

  return (
    <header className={styles.header}>
      <div>
        <Link to="/">
          <img className={styles.logo} src={logo} alt="logo" />
        </Link>
      </div>

      <div className={styles.userActions}>
        <p>{user?.name}</p>
        {/* <SessionTimer /> */}

        <button type="button" onClick={handleLogout}>
          <span>Kijelentkezés</span>
          <IoMdPower className={styles.icon} />
        </button>
      </div>
    </header>
  );
}
