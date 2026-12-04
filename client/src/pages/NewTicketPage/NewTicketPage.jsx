import { useNavigate } from "react-router";
import { useState } from "react";
import { apiFetch } from "../../api/api";
import useFetch from "../../hooks/useFetch.js";
import PageHeader from "../../components/PageHeader/PageHeader";

import { IoArrowUndoOutline } from "react-icons/io5";
import styles from "./NewTicketPage.module.css";

export default function NewTicketPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    // userId: "", // backend JWT alapján határozza meg
    categoryId: "",
    priorityId: "",
  });

  const handleChange = (event) => {
    // setForm({ ...form, [event.target.name]: event.target.value });
    const { name, value } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      const response = await apiFetch("/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          description: form.description,
          // mindig a hitelesített felhasználó access tokenjéből vedd át, ne a frontend által küldött adatból, így egy felhasználó nem tud más nevében hibajegyet létrehozni
          // userId:,
          categoryId: form.categoryId,
          priorityId: form.priorityId,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.data.message || "Nem sikerült létrehozni a hibajegyet",
        );
      }

      navigate(`/jegyek/${result.data.id}`);
    } catch (error) {
      console.error("Nem sikerült létrehozni a hibajegyet:", error);
    }
  };

  const { data: categories, isLoading: isCategoriesFetching } = useFetch(
    "/categories",
    "Nem sikerült lekérni a kategóriákat",
  );

  const { data: priorities, isLoading: isPrioritiesFetching } = useFetch(
    "/priorities",
    "Nem sikerült lekérni a prioritásokat",
  );

  return (
    <>
      <PageHeader
        eyebrow="Új hibajegy"
        title="Probléma bejelentése"
        description="Írd le részletesen, miben segíthetünk."
        linkText="Vissza a jegyekhez"
        linkTo="/jegyek"
        icon={IoArrowUndoOutline}
      />

      <form className={styles.ticketForm} onSubmit={handleSubmit}>
        <div className={styles.titleField}>
          <label htmlFor="title">Cím</label>
          <input
            id="title"
            name="title"
            type="text"
            placeholder="Rövid, leíró cím"
            value={form.title}
            onChange={handleChange}
          />
        </div>

        <div className={styles.descriptionField}>
          <label htmlFor="description">Leírás</label>
          <textarea
            id="description"
            name="description"
            rows={7}
            placeholder="Mi történt? Mikor jelentkezett a hiba?"
            value={form.description}
            onChange={handleChange}
          />
        </div>

        <div className={styles.categoryField}>
          <label htmlFor="category">Kategória</label>
          {!isCategoriesFetching && categories.length > 0 && (
            <select
              id="category"
              name="categoryId"
              value={form.categoryId}
              onChange={handleChange}
            >
              <option value="">Válassz kategóriát</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className={styles.priorityField}>
          <label htmlFor="priority">Prioritás</label>
          {!isPrioritiesFetching && priorities.length > 0 && (
            <select
              id="priority"
              name="priorityId"
              value={form.categoryId}
              onChange={handleChange}
            >
              <option value="">Válassz prioritást</option>
              {priorities.map((priority) => (
                <option key={priority.id} value={priority.id}>
                  {priority.name}
                </option>
              ))}
            </select>
          )}
        </div>

        <button type="submit">Hibajegy létrehozása</button>
      </form>
    </>
  );
}
