import { useEffect, useState } from "react";
import { apiFetch } from "../api/api.js";

export default function useFetch(
  url,
  errorMessage = "Nem sikerült lekérni az adatokat",
  // initialValue = [],
) {
  // const [data, setData] = useState(initialValue);
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    const fetchData = async () => {
      setIsLoading(true);

      try {
        const response = await apiFetch(url);

        if (!response.ok) {
          throw new Error(`${errorMessage}: ${response.status}`);
        }

        const result = await response.json();

        if (!ignore) {
          setData(result.data);
          setPagination(result.pagination ?? null);
        }
      } catch (error) {
        console.error(error);
      } finally {
        if (!ignore) setIsLoading(false);
      }
    };

    fetchData();

    return () => (ignore = true);
  }, [url, errorMessage]);

  return {
    data,
    setData,
    pagination,
    isLoading,
  };
}
