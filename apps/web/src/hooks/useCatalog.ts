import { useQuery } from "@tanstack/react-query";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

async function fetchFromApi(endpoint: string) {
  const res = await fetch(`${API_BASE_URL}/api${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.message || `API error: ${res.statusText}`);
  }

  const result = await res.json();
  return result.data;
}

export function useCountries() {
  return useQuery({
    queryKey: ["catalog", "countries"],
    queryFn: () => fetchFromApi("/countries"),
  });
}

export function usePlans() {
  return useQuery({
    queryKey: ["catalog", "plans"],
    queryFn: () => fetchFromApi("/plans"),
  });
}
