import { useState } from "react";
import useResource from "../../hooks/useResource.js";
import PageHeader from "../../components/PageHeader/PageHeader";
import {
  validateCategory,
  validatePriority,
} from "./AdminDashboardPage.validation.js";

import { FaUsers } from "react-icons/fa";
import styles from "./AdminDashboardPage.module.css";

export default function AdminDashboardPage() {
  const categories = useResource("/categories", {
    fetch: "Nem sikerült lekérni a kategóriákat",
    add: "Nem sikerült hozzáadni a kategóriákat",
    remove: "Nem sikerült törölni a kategóriákat",
  });
  const [newCategory, setNewCategory] = useState("");
  const [categoryErrors, setCategoryErrors] = useState({});

  const priorities = useResource("/priorities", {
    fetch: "Nem sikerült lekérni a prioritásokat",
    add: "Nem sikerült hozzáadni a prioritásokat",
    remove: "Nem sikerült törölni a prioritásokat",
  });
  const [newPriorityName, setNewPriorityName] = useState("");
  const [newPriorityLevel, setNewPriorityLevel] = useState("");
  const [priorityErrors, setPriorityErrors] = useState({});

  const handleAddCategory = async () => {
    const newClientErrors = validateCategory(newCategory);

    setCategoryErrors(newClientErrors);

    if (Object.keys(newClientErrors).length > 0) {
      return;
    }

    const ok = await categories.add({ categoryName: newCategory });

    if (ok) setNewCategory("");
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm("Biztosan törlöd ezt a kategóriát?")) return;
    await categories.remove(id);
  };

  const handleAddPriority = async () => {
    const newClientErrors = validatePriority({
      priorityName: newPriorityName,
      priorityLevel: Number(newPriorityLevel),
    });

    setPriorityErrors(newClientErrors);

    if (Object.keys(newClientErrors).length > 0) {
      // ezt töröld, ha tesztelni akarod a szerverről jövő errort is
      return;
    }

    const ok = await priorities.add({
      priorityName: newPriorityName,
      priorityLevel: Number(newPriorityLevel),
    });

    if (ok) {
      setNewPriorityName("");
      setNewPriorityLevel("");
    }
  };

  const handleDeletePriority = async (id) => {
    if (!window.confirm("Biztosan törlöd ezt a prioritást?")) return;
    await priorities.remove(id);
  };

  // const [categoryIsFetching, setCategoryIsFetching] = useState(false);
  // const [priorityIsFetching, setPriorityIsFetching] = useState(false);

  // const [categories, setCategories] = useState([]);
  // const [newCategory, setNewCategory] = useState("");

  // const [priorities, setPriorities] = useState([]);
  // const [newPriorityName, setNewPriorityName] = useState("");
  // const [newPriorityLevel, setNewPriorityLevel] = useState("");

  // useEffect(() => {
  //   const fetchCategories = async () => {
  //     setCategoryIsFetching(true);

  //     try {
  //       const response = await apiFetch("/categories");

  //       if (!response.ok) {
  //         throw new Error(
  //           `Nem sikerült lekérni a kategóriákat: ${response.status}`,
  //         );
  //       }

  //       const data = await response.json();

  //       setCategories(data);
  //       setCategoryIsFetching(false);
  //     } catch (error) {
  //       console.error(error);
  //       setCategoryIsFetching(false);
  //     }
  //   };

  //   fetchCategories();
  // }, []);

  // useEffect(() => {
  //   const fetchPriorities = async () => {
  //     setPriorityIsFetching(true);

  //     try {
  //       const response = await apiFetch("/priorities");

  //       if (!response.ok) {
  //         throw new Error(
  //           `Nem sikerült lekérni a prioritásokat: ${response.status}`,
  //         );
  //       }

  //       const data = await response.json();

  //       setPriorities(data);
  //       setPriorityIsFetching(false);
  //     } catch (error) {
  //       console.error(error);
  //       setPriorityIsFetching(false);
  //     }
  //   };

  //   fetchPriorities();
  // }, []);

  // const handleAddCategory = async () => {
  //   if (!newCategory) return;

  //   try {
  //     const response = await apiFetch(`/categories/`, {
  //       method: "POST",
  //       headers: { "Content-Type": "application/json" },
  //       body: JSON.stringify({
  //         categoryName: newCategory,
  //       }),
  //     });

  //     if (!response.ok) {
  //       throw new Error(
  //         `Nem sikerült hozzáadni a kategóriát: ${response.status}`,
  //       );
  //     }

  //     const data = await response.json();

  //     // hozzáadás utáni frissítés
  //     setCategories((prev) => [...prev, data]);
  //     setNewCategory("");
  //   } catch (error) {
  //     console.error(error);
  //   }
  // };

  // const handleDeleteCategory = async (categoryId) => {
  //   if (!window.confirm("Biztosan törlöd ezt a kategóriát?")) return;

  //   try {
  //     const response = await apiFetch(`/categories/id/${categoryId}`, {
  //       method: "DELETE",
  //     });

  //     if (!response.ok) {
  //       throw new Error(
  //         `Nem sikerült törölni a kategóriát: ${response.status}`,
  //       );
  //     }

  //     // törlés utáni frissítés
  //     setCategories((prev) =>
  //       prev.filter((category) => category.id !== categoryId),
  //     );
  //   } catch (error) {
  //     console.error(error);
  //   }
  // };

  // const handleAddPriority = async () => {
  //   if (!newPriorityName || !newPriorityLevel) return;

  //   try {
  //     const response = await apiFetch(`/priorities`, {
  //       method: "POST",
  //       headers: { "Content-Type": "application/json" },
  //       body: JSON.stringify({
  //         priorityName: newPriorityName,
  //         priorityLevel: newPriorityLevel,
  //       }),
  //     });

  //     if (!response.ok) {
  //       throw new Error(
  //         `Nem sikerült hozzáadni a prioritást: ${response.status}`,
  //       );
  //     }

  //     const data = await response.json();

  //     setPriorities((prev) => [...prev, data]);
  //     setNewPriorityName("");
  //     setNewPriorityLevel("");
  //   } catch (error) {
  //     console.error(error);
  //   }
  // };

  // const handleDeletePriority = async (priorityId) => {
  //   if (!window.confirm("Biztosan törlöd ezt a prioritást?")) return;

  //   try {
  //     const response = await apiFetch(`/priorities/id/${priorityId}`, {
  //       method: "DELETE",
  //     });

  //     if (!response.ok) {
  //       throw new Error(
  //         `Nem sikerült törölni a prioritást: ${response.status}`,
  //       );
  //     }

  //     // törlés utáni frissítés
  //     setPriorities((prev) =>
  //       prev.filter((priority) => priority.id !== priorityId),
  //     );
  //   } catch (error) {
  //     console.error(error);
  //   }
  // };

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
          <p>Nyitott jegyek</p>
          <span>0</span>
        </div>

        <div>
          <p>Átlagos életkor</p>
          <span>0 nap</span>
        </div>

        <div>
          <p>Összes státusz</p>
          <span>0</span>
        </div>
      </div>

      <div className={styles.dashboardColumns}>
        <div className={styles.adminPanel}>
          <h2>Jegyek státusz szerint</h2>

          <ul>
            <li className={styles.barRow}>
              <p>Nyitott</p>
              <span>0</span>
            </li>

            <li className={styles.barRow}>
              <p>Folyamatban</p>
              <span>0</span>
            </li>

            <li className={styles.barRow}>
              <p>Megoldva</p>
              <span>0</span>
            </li>

            <li className={styles.barRow}>
              <p>Lezárva</p>
              <span>0</span>
            </li>
          </ul>
        </div>

        <div className={styles.adminPanel}>
          <h2>Jegyek kategóriánként</h2>

          <ul>
            <li className={styles.barRow}>
              <p>Hardver</p>
              <span>0</span>
            </li>

            <li className={styles.barRow}>
              <p>Szoftver</p>
              <span>0</span>
            </li>

            <li className={styles.barRow}>
              <p>Hozzáférés</p>
              <span>0</span>
            </li>
          </ul>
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
                  setCategoryErrors({});
                }}
              />
              <button type="submit">Hozzáadás</button>
            </div>

            {categoryErrors.categoryName && (
              <p className={styles.fieldError}>{categoryErrors.categoryName}</p>
            )}
          </form>

          {!categories.isLoading && categories.items.length > 0 && (
            <ul>
              {categories.items.map((category) => (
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
              e.preventDefault();
              handleAddPriority();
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
                  setPriorityErrors({});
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
                  setPriorityErrors({});
                }}
              />
              <button type="submit">Hozzáadás</button>
            </div>

            {priorityErrors.priorityName && (
              <p className={styles.fieldError}>{priorityErrors.priorityName}</p>
            )}

            {priorityErrors.priorityLevel && (
              <p className={styles.fieldError}>
                {priorityErrors.priorityLevel}
              </p>
            )}
          </form>

          {!priorities.isLoading && priorities.items.length > 0 && (
            <ul>
              {priorities.items.map((priority) => (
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
