import { useQuery } from "@tanstack/react-query";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

// Helper fetch client that appends auth tokens if available
async function fetchFromApi(endpoint: string) {
  const res = await fetch(`${API_BASE_URL}/api${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      // If we store token in localStorage, attach it
      "Authorization": `Bearer ${typeof window !== "undefined" ? localStorage.getItem("token") || "" : ""}`,
    },
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.message || `API error: ${res.statusText}`);
  }

  const result = await res.json();
  return result.data;
}

export function useAnalytics() {
  return useQuery({
    queryKey: ["analytics", "overview"],
    queryFn: () => fetchFromApi("/analytics/overview"),
    refetchInterval: 30000, // Auto refresh every 30s
  });
}

export function useRevenueMetrics(days: number = 30) {
  return useQuery({
    queryKey: ["analytics", "revenue", days],
    queryFn: () => fetchFromApi(`/analytics/revenue?days=${days}`),
    refetchInterval: 60000, // Auto refresh every 60s
  });
}

export function useConversions() {
  return useQuery({
    queryKey: ["analytics", "conversions"],
    queryFn: () => fetchFromApi("/analytics/conversions"),
    refetchInterval: 30000,
  });
}

export function useProviderMetrics() {
  return useQuery({
    queryKey: ["analytics", "providers"],
    queryFn: () => fetchFromApi("/analytics/providers"),
    refetchInterval: 15000, // Refresh faster for SRE provider monitoring
  });
}

export function useSystemHealth() {
  return useQuery({
    queryKey: ["analytics", "system-health"],
    queryFn: () => fetchFromApi("/analytics/system-health"),
    refetchInterval: 5000, // Poll every 5 seconds for system metrics
  });
}
