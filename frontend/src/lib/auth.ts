import { getBaseApiUrl } from "@/lib/api";

const ACCESS_KEY = "prm_banyuanyar_access_token";
const REFRESH_KEY = "prm_banyuanyar_refresh_token";

export function saveTokens(access: string, refresh?: string) {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(ACCESS_KEY, access);
  if (refresh) {
    window.sessionStorage.setItem(REFRESH_KEY, refresh);
  }
}

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.sessionStorage.getItem(ACCESS_KEY);
}

export function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.sessionStorage.getItem(REFRESH_KEY);
}

export function clearTokens() {
  if (typeof window === "undefined") return;
  window.sessionStorage.removeItem(ACCESS_KEY);
  window.sessionStorage.removeItem(REFRESH_KEY);
}

async function tryRefreshToken(): Promise<string | null> {
  const refresh = getRefreshToken();
  if (!refresh) return null;

  try {
    const res = await fetch(`${getBaseApiUrl()}/api/auth/token/refresh/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { access?: string };
    if (!data.access) return null;
    saveTokens(data.access);
    return data.access;
  } catch {
    return null;
  }
}

export async function authFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const baseUrl = getBaseApiUrl();
  const url = `${baseUrl}${path.startsWith("/") ? path : `/${path}`}`;
  const token = getAccessToken();

  const headers = new Headers(init.headers);
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let res = await fetch(url, { ...init, headers });

  if (res.status === 401) {
    const newAccess = await tryRefreshToken();
    if (newAccess) {
      headers.set("Authorization", `Bearer ${newAccess}`);
      res = await fetch(url, { ...init, headers });
    }
  }

  return res;
}