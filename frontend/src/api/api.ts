const apiBaseUrl = import.meta.env.VITE_API_BASE_URL as string | undefined;

export const apiUrl = (path: string) => {
  // Для локальной разработки используется прокси Vite по относительному `/api/*`.
  if (!apiBaseUrl) return path;
  if (!path.startsWith('/')) return `${apiBaseUrl}/${path}`;
  return `${apiBaseUrl}${path}`;
};

