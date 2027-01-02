import { useEffect, useState } from "react";
import { apiFetch } from "../../api/api.js";
import PageHeader from "../../components/PageHeader/PageHeader";
import {
  validateCategory,
  validatePriority,
} from "./AdminDashboardPage.validation.js";

import { FaUsers } from "react-icons/fa";
import styles from "./AdminDashboardPage.module.css";

export default function AdminDashboardPage() {
  const [statistics, setStatistics] = useState([]);

  const [categories, setCategories] = useState([]);
  const [categoryIsFetching, setCategoryIsFetching] = useState(false);
  const [newCategory, setNewCategory] = useState("");
  const [categoryClientErrors, setCategoryClientErrors] = useState([]);
  const [categoryServerErrors, setCategoryServerErrors] = useState([]);

  const [priorities, setPriorities] = useState([]);
  const [priorityIsFetching, setPriorityIsFetching] = useState(false);
  const [newPriorityName, setNewPriorityName] = useState("");
  const [newPriorityLevel, setNewPriorityLevel] = useState("");
  const [priorityClientErrors, setPriorityClientErrors] = useState([]);
  const [priorityServerErrors, setPriorityServerErrors] = useState([]);

  useEffect(() => {
    const fetchStatistics = async () => {
      try {
        const response = await apiFetch("/statistics");

        if (!response.ok) {
          throw new Error("Client: Nem sikerült lekérni a státuszokat.");
        }

        const result = await response.json();

        setStatistics(result.data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchStatistics();
  }, []);

  useEffect(() => {
    const fetchCategories = async () => {
      setCategoryIsFetching(true);

      try {
        const response = await apiFetch("/categories");

        if (!response.ok) {
          throw new Error("Client: Nem sikerült lekérni a kategóriákat.");
        }

        const result = await response.json();

        setCategories(result.data);
      } catch (error) {
        console.error(error);
      } finally {
        setCategoryIsFetching(false);
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchPriorities = async () => {
      setPriorityIsFetching(true);

      try {
        const response = await apiFetch("/priorities");

        if (!response.ok) {
          throw new Error("Client: Nem sikerült lekérni a prioritásokat.");
        }

        const result = await response.json();

        setPriorities(result.data);
      } catch (error) {
        console.error(error);
      } finally {
        setPriorityIsFetching(false);
      }
    };

    fetchPriorities();
  }, []);

  const handleAddCategory = async () => {
    const newCategoryClientErrors = validateCategory({ newCategory });

    setCategoryClientErrors(newCategoryClientErrors);

    if (Object.keys(newCategoryClientErrors).length > 0) {
      return;
    }

    try {
      const response = await apiFetch(`/categories`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          categoryName: newCategory,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        setCategoryServerErrors(errorData.errors);
        console.error("Client: Nem sikerült hozzáadni a kategóriát.");
        return;
      }

      const result = await response.json();

      // hozzáadás utáni frissítés
      setCategories((prev) => [...prev, result.data]);
      setNewCategory("");
    } catch (error) {
      console.error(error);
    }
  };

  const handleDeleteCategory = async (categoryId) => {
    if (!window.confirm("Biztosan törlöd ezt a kategóriát?")) return;

    try {
      const response = await apiFetch(`/categories/id/${categoryId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Client: Nem sikerült törölni a kategóriát.");
      }

      // törlés utáni frissítés
      setCategories((prev) =>
        prev.filter((category) => category.id !== categoryId),
      );
    } catch (error) {
      console.error(error);
    }
  };

  const handleAddPriority = async () => {
    const newClientPriorityErrors = validatePriority({
      newPriorityName,
      newPriorityLevel,
    });

    setPriorityClientErrors(newClientPriorityErrors);

    if (Object.keys(newClientPriorityErrors).length > 0) {
      return;
    }

    try {
      const response = await apiFetch(`/priorities`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          priorityName: newPriorityName,
          priorityLevel: newPriorityLevel,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        setPriorityServerErrors(errorData.errors);
        console.error("Client: Nem sikerült hozzáadni a prioritást.");
        return;
      }

      const result = await response.json();

      setPriorities((prev) => [...prev, result.data]);
      setNewPriorityName();
      setNewPriorityLevel();
    } catch (error) {
      console.error(error);
    }
  };

  const handleDeletePriority = async (priorityId) => {
    if (!window.confirm("Biztosan törlöd ezt a prioritást?")) return;

    try {
      const response = await apiFetch(`/priorities/id/${priorityId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Client: Nem sikerült törölni a prioritást.");
      }

      // törlés utáni frissítés
      setPriorities((prev) =>
        prev.filter((priority) => priority.id !== priorityId),
      );
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Admin dashboard"
        title="Áttekintés"
        description="A PanicDesk aktuális állapota és törzsadatai."
        linkText="Felhasználók kezelése"
        linkTo="/admin-users"
        icon={FaUsers}
      />

      <div className={styles.stats}>
        <div>
          <p>Összes jegy</p>
          <span>{statistics.statuses?.tickets}</span>
        </div>
      </div>

      <div className={styles.dashboardColumns}>
        <div className={styles.adminPanel}>
          <h2>Jegyek státusz szerint</h2>

          <ul>
            <li className={styles.barRow}>
              <p>Nyitott</p>
              <span>{statistics.statuses?.open}</span>
            </li>

            <li className={styles.barRow}>
              <p>Folyamatban</p>
              <span>{statistics.statuses?.in_progress}</span>
            </li>

            <li className={styles.barRow}>
              <p>Megoldva</p>
              <span>{statistics.statuses?.resolved}</span>
            </li>

            <li className={styles.barRow}>
              <p>Lezárva</p>
              <span>{statistics.statuses?.closed}</span>
            </li>
          </ul>
        </div>

        <div className={styles.adminPanel}>
          <h2>Jegyek kategóriánként</h2>

          {!categoryIsFetching && categories.length > 0 && (
            <ul>
              {categories.map((category) => {
                const stats = statistics.categories?.find(
                  (item) => item.id === category.id,
                );

                return (
                  <li key={category.id} className={styles.barRow}>
                    <p>{category.name}</p>
                    <span>{stats?.count ?? 0}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className={styles.adminPanel}>
          <h2>Kategóriák kezelése</h2>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAddCategory();
            }}
          >
            <div>
              <input
                id="categoryName"
                name="categoryName"
                type="text"
                placeholder="Új kategória"
                value={newCategory}
                onChange={(e) => {
                  setNewCategory(e.target.value);
                  setCategoryClientErrors([]);
                  setCategoryServerErrors([]);
                }}
              />
              <button type="submit">Hozzáadás</button>
            </div>

            {categoryClientErrors && (
              <p className={styles.fieldError}>
                {categoryClientErrors.categoryName}
              </p>
            )}

            {categoryServerErrors && (
              <p className={styles.fieldError}>
                {categoryServerErrors.categoryName}
              </p>
            )}
          </form>

          {!categoryIsFetching && categories.length > 0 && (
            <ul>
              {categories.map((category) => (
                <li key={category.id}>
                  <p>{category.name}</p>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(category.id)}
                  >
                    Törlés
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className={styles.adminPanel}>
          <h2>Prioritások kezelése</h2>

          <form
            onSubmit={(e) => {
              e.preventDefault([]);
              handleAddPriority([]);
            }}
          >
            <div>
              <input
                id="priorityName"
                name="priorityName"
                type="text"
                placeholder="Új prioritás"
                value={newPriorityName}
                onChange={(e) => {
                  setNewPriorityName(e.target.value);
                  setPriorityClientErrors([]);
                  setPriorityServerErrors([]);
                }}
              />
              <input
                id="priorityLevel"
                name="priorityLevel"
                type="text"
                placeholder="1-9"
                value={newPriorityLevel}
                onChange={(e) => {
                  setNewPriorityLevel(e.target.value);
                  setPriorityClientErrors([]);
                  setPriorityServerErrors([]);
                }}
              />
              <button type="submit">Hozzáadás</button>
            </div>

            {priorityClientErrors && (
              <p className={styles.fieldError}>
                {priorityClientErrors.priorityName}
              </p>
            )}

            {priorityClientErrors && (
              <p className={styles.fieldError}>
                {priorityClientErrors.priorityLevel}
              </p>
            )}

            {priorityServerErrors && (
              <p className={styles.fieldError}>
                {priorityServerErrors.priorityName}
              </p>
            )}

            {priorityServerErrors && (
              <p className={styles.fieldError}>
                {priorityServerErrors.priorityLevel}
              </p>
            )}
          </form>

          {!priorityIsFetching && priorities.length > 0 && (
            <ul>
              {priorities.map((priority) => (
                <li key={priority.id}>
                  <p>
                    {priority.name} ({priority.level})
                  </p>
                  <button
                    type="button"
                    onClick={() => handleDeletePriority(priority.id)}
                  >
                    Törlés
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}
