import { apiFetch } from "../api/api.js";
import useFetch from "./useFetch.js";

export default function useResource(path, messages) {
  const {
    data: items,
    setData: setItems,
    isLoading,
  } = useFetch(path, messages.fetch);

  const add = async (body) => {
    try {
      const response = await apiFetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        throw new Error(`${messages.add}: ${response.status}`);
      }

      const result = await response.json();

      // Hozzáadásnál:
      // A [...prev, result] azt jelenti: "vedd a régi lista összes elemét (...prev), és tedd mögé az újat (result)"
      setItems((prev) => [...prev, result.data]);

      return true;
    } catch (error) {
      console.error(error);
      return false;
    }
  };

  const remove = async (id) => {
    try {
      const response = await apiFetch(`${path}/id/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error(`${messages.remove}: ${response.status}`);
      }

      // Eltávolításnál:
      // A filter végigmegy a régi listán, és csak azokat az elemeket tartja meg, amelyekre a feltétel igaz.
      setItems((prev) => prev.filter((item) => item.id !== id));
      return true;
    } catch (error) {
      console.error(error);
      return false;
    }
  };

  return { items, isLoading, add, remove };
}
