// Itt fogjuk megoldani:
// - Access token memóriában tárolását.
// - Cookie-k automatikus küldését.
// - Refresh token kérését.
// - Lejárt access token esetén automatikus újrapróbálkozást.
// - Párhuzamos 401 válaszok kezelését.

const API_URL = import.meta.env.VITE_API_URL;

let accessToken = null;
let refreshPromise = null;

// Access token beállítása memóriában
const setAccessToken = (token) => {
  accessToken = token;
};

// Refresh tokennel új access token kérése
const refreshAccessToken = async () => {
  // Ha már folyamatban van egy refresh,
  // a többi kérés ugyanazt az ígéretet használja.
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      const response = await fetch(`${API_URL}/auth/refresh`, {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        setAccessToken(null);
        window.dispatchEvent(new Event("auth:expired"));
        return null;
      }

      const data = await response.json();
      // const result = await response.json();

      setAccessToken(data.accessToken);
      // setAccessToken(result.data.accessToken);

      return data;
      // return result.data;
    } catch (error) {
      setAccessToken(null);
      window.dispatchEvent(new Event("auth:expired"));
      throw error;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
};

// Központi API-kérés
const apiFetch = async (endpoint, options = {}) => {
  // const { _retry, ...fetchOptions } = options;
  const { _retry = false, ...fetchOptions } = options;

  const makeRequest = () => {
    // const headers = new Headers(options.headers);
    const headers = new Headers(fetchOptions.headers);

    if (accessToken) {
      headers.set("Authorization", `Bearer ${accessToken}`);
    }

    return fetch(`${API_URL}${endpoint}`, {
      ...fetchOptions,
      headers,
      credentials: "include",
    });
  };

  let response = await makeRequest();

  // Csak 401 esetén próbálunk refresh-t.
  if (response.status === 401 && !_retry) {
    const refreshed = await refreshAccessToken();

    if (refreshed) {
      response = await apiFetch(endpoint, {
        // ...fetchOptions,
        ...options,
        _retry: true,
      });
    }

    if (response.status === 401) {
      setAccessToken(null);
      window.dispatchEvent(new Event("auth:expired"));
    }
  }

  return response;
};

export { setAccessToken, refreshAccessToken, apiFetch };

// Miért van szükség a refreshPromise változóra?

// Tegyük fel, hogy egyszerre három API-kérés történik:
// - /users
// - /tickets
// - /dashboard

// Mindhárom 401-es választ kap, mert lejárt az access token.

// Nem szeretnénk három külön refresh kérést indítani. A refreshPromise biztosítja, hogy egyszerre csak egy tokenfrissítés történjen, a többi kérés pedig megvárja annak eredményét.

// A _retry pedig megakadályozza a végtelen újrapróbálkozást.

// Fontos: ez a megoldás egyetlen böngészőfülön belül koordinálja a kéréseket. Több böngészőfül között nincs közös refreshPromise.
