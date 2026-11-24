import { FaUsers } from "react-icons/fa";
import { apiFetch } from "../../api/api.js";
import PageHeader from "../../components/PageHeader/PageHeader";
import styles from "./AdminDashboardPage.module.css";
import { useEffect } from "react";
import { useState } from "react";

export default function AdminDashboardPage() {
  const [isFetching, setIsFetching] = useState(false);
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState("");

  useEffect(() => {
    const fetchCategories = async () => {
      setIsFetching(true);

      try {
        const response = await apiFetch("/categories");

        if (!response.ok) {
          throw new Error(
            `Nem sikerült lekérni a kategóriákat: ${response.status}`,
          );
        }

        const data = await response.json();

        setCategories(data);
        setIsFetching(false);
      } catch (error) {
        console.error(error);
        setIsFetching(false);
      }
    };

    fetchCategories();
  }, []);

  const handleAddCategory = async () => {
    const name = newCategory;

    if (!newCategory) return;

    try {
      const response = await apiFetch(`/categories/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          categoryName: name,
        }),
      });

      if (!response.ok) {
        throw new Error(
          `Nem sikerült hozzáadni a kategóriát: ${response.status}`,
        );
      }

      const data = await response.json();

      // hozzáadás utáni frissítés
      setCategories((prev) => [...prev, data]);
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async (categoryId) => {
    if (!window.confirm("Biztosan törlöd ezt a kategóriát?")) return;

    try {
      const response = await apiFetch(`/categories/id/${categoryId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error(
          `Nem sikerült törölni a felhasználót: ${response.status}`,
        );
      }

      // törlés utáni frissítés
      setCategories((prev) =>
        prev.filter((category) => category.id !== categoryId),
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
                onChange={(e) => setNewCategory(e.target.value)}
              />
              <button type="submit">Hozzáadás</button>
            </div>
          </form>

          {!isFetching && categories.length > 0 && (
            <ul>
              {categories.map((category) => (
                <li key={category.name}>
                  <p>{category.name}</p>
                  <button
                    type="button"
                    onClick={() => handleDelete(category.id)}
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

          <form action="">
            <div>
              <input type="text" placeholder="Új prioritás" />
              <input type="text" placeholder="1-9" />
              <button type="submit">Hozzáadás</button>
            </div>
          </form>

          <ul>
            <li>
              <p>{`Alacsony (1)`}</p>
              <button>Törlés</button>
            </li>

            <li>
              <p>{`Normál (2)`}</p>
              <button>Törlés</button>
            </li>

            <li>
              <p>{`Magas (3)`}</p>
              <button>Törlés</button>
            </li>

            <li>
              <p>{`Sürgős (4)`}</p>
              <button>Törlés</button>
            </li>
          </ul>
        </div>
      </div>
    </>
  );
}
