import { useEffect, useState } from "react";
import { apiFetch } from "../../api/api.js";
import { MdDashboardCustomize } from "react-icons/md";
import PageHeader from "../../components/PageHeader/PageHeader";
import styles from "./AdminUsersPage.module.css";

export default function AdminUsersPage() {
  const [isFetching, setIsFetching] = useState(false);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");

  useEffect(() => {
    const fetchUsers = async () => {
      setIsFetching(true);

      try {
        const params = new URLSearchParams();

        if (search) {
          params.append("name", search);
        }

        if (roleFilter) {
          params.append("role", roleFilter);
        }

        const queryString = params.toString();

        const url = queryString ? `/users?${queryString}` : `/users`;

        const response = await apiFetch(url);

        if (!response.ok) {
          throw new Error(
            `Nem sikerült lekérni a felhasználókat: ${response.status}`,
          );
        }

        const result = await response.json();

        setUsers(result.data);
        setIsFetching(false);
      } catch (error) {
        console.error(error);
        setIsFetching(false);
      }
    };

    fetchUsers();
  }, [search, roleFilter]);

  const handleRoleChange = async (userId, newRole) => {
    try {
      const response = await apiFetch(`/users/id/${userId}/role`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ role: newRole }),
      });

      if (!response.ok) {
        throw new Error(
          `Nem sikerült módosítani a felhasználót: ${response.status}`,
        );
      }

      const result = await response.json();

      // a backend által visszaadott user-rel cseréljük le a listában
      setUsers((prev) =>
        prev.map((user) => (user.id === userId ? result.data : user)),
      );
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async (userId) => {
    if (!window.confirm("Biztosan törlöd ezt a felhasználót?")) return;

    try {
      const response = await apiFetch(`/users/id/${userId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error(
          `Nem sikerült törölni a felhasználót: ${response.status}`,
        );
      }

      // törlés utáni frissítés
      setUsers((prev) => prev.filter((user) => user.id !== userId));
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Admin users"
        title="Felhasználók"
        description="Felhasználók kezelése."
        linkText="Admin dashboard"
        linkTo="/admin-dashboard"
        icon={MdDashboardCustomize}
      />

      <div className={styles.filterBar}>
        <div>
          <input
            aria-label="Név keresése"
            placeholder="Név keresése..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          ></input>
        </div>

        <div>
          <select
            aria-label="Role szűrő"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="">Minden role</option>
            <option value="ADMIN">Admin</option>
            <option value="USER">User</option>
          </select>
        </div>
      </div>

      {isFetching && <p>Fetching users...</p>}

      {!isFetching && users.length === 0 && <p>Nincsenek felhasználók</p>}

      {!isFetching && users.length > 0 && (
        <ul className={styles.userList}>
          {users.map((user) => (
            <li key={user.id}>
              <p>{user.name}</p>
              <span>{user.email}</span>
              <span>{user.role}</span>

              <div className={styles.userActions}>
                <select
                  aria-label="Role"
                  value={user.role}
                  onChange={(e) => handleRoleChange(user.id, e.target.value)}
                >
                  <option value="ADMIN">Admin</option>
                  <option value="USER">User</option>
                </select>

                <button type="button" onClick={() => handleDelete(user.id)}>
                  Törlés
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
