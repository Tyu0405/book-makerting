export interface ApiFetchOptions {
  tags?: string[];
  revalidate?: number;
  cache?: RequestCache;
}

export function getApiBaseUrl(): string {
  // If running in browser, use relative /api
  if (typeof window !== 'undefined') {
    return process.env.NEXT_PUBLIC_API_URL || '/api';
  }
  // Server-side
  return process.env.API_INTERNAL_URL || 'http://127.0.0.1:5000/api';
}

export async function apiGet<T>(
  endpoint: string,
  options: ApiFetchOptions = {},
): Promise<T | null> {
  const baseUrl = getApiBaseUrl();
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const url = `${baseUrl}${cleanEndpoint}`;

  const fetchOptions: RequestInit = {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
    next: {
      tags: options.tags,
      revalidate: options.revalidate ?? 3600, // ISR default 1 hour
    },
  };

  try {
    const res = await fetch(url, fetchOptions);
    if (!res.ok) {
      if (res.status === 404) return null;
      console.warn(`[apiGet] HTTP error ${res.status} on ${url}`);
      return null;
    }
    return (await res.json()) as T;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.warn(`[apiGet] Failed to fetch ${url}: ${message}`);
    return null;
  }
}
