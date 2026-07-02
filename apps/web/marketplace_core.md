# BirdSIM Marketplace Core Frontend & Caching Architecture

This document defines the Next.js App Router directories, React Query caching strategies, dynamic SEO rules, and search-filter architectures for the BirdSIM marketplace core.

---

## 1. Next.js 15 Folder & Route Structure

The catalog system utilizes dynamic segments for country, region, and plan pages to ensure high search rank positions and rapid loading states:

```
apps/web/src/app/
├── destinations/
│   └── page.tsx                # List of all active countries & regions (cheapest cards)
│
├── esim/
│   └── [country]/
│       ├── page.tsx            # Specific country catalog (e.g., /esim/japan)
│       └── error.tsx           # Handles invalid country slugs gracefully
│
├── region/
│   └── [region]/
│       └── page.tsx            # Specific regional catalog (e.g., /region/europe)
│
└── plans/
    └── [slug]/
        └── page.tsx            # Plan detail & side-by-side comparison page
```

---

## 2. React Query Caching Strategy

To deliver an instant-load feel, BirdSIM combines Next.js Server Component page foundations (for SEO indexing) with client-side React Query hydration for sorting, filtering, and live searches.

### Query Key Directory

| Target Endpoint        | Query Key                | Stale Time | Cache Time | Refetch Policy                |
| :--------------------- | :----------------------- | :--------- | :--------- | :---------------------------- |
| `GET /countries`       | `["countries"]`          | 1 hour     | 2 hours    | Refetch on window focus off   |
| `GET /countries/:slug` | `["countries", slug]`    | 15 minutes | 30 minutes | Static backdrop               |
| `GET /regions/:slug`   | `["regions", slug]`      | 15 minutes | 30 minutes | Static backdrop               |
| `GET /plans/filter`    | `["plans", { filters }]` | 5 minutes  | 10 minutes | Refetch on parameter change   |
| `GET /search`          | `["search", query]`      | 1 minute   | 5 minutes  | Instantly queries on debounce |

### React Query Hooks Example

File: `apps/web/src/hooks/use-plans.ts`

```typescript
import { useQuery } from "@tanstack/react-query";

interface PlanFilters {
  countrySlug?: string;
  regionSlug?: string;
  minDataAmountGb?: number;
  maxPriceCents?: number;
  sortBy?: "price_asc" | "price_desc" | "popularity";
}

export function usePlans(filters: PlanFilters) {
  return useQuery({
    queryKey: ["plans", filters],
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      if (filters.countrySlug) searchParams.append("countrySlug", filters.countrySlug);
      if (filters.regionSlug) searchParams.append("regionSlug", filters.regionSlug);
      if (filters.minDataAmountGb)
        searchParams.append("minDataAmountGb", String(filters.minDataAmountGb));
      if (filters.maxPriceCents)
        searchParams.append("maxPriceCents", String(filters.maxPriceCents));
      if (filters.sortBy) searchParams.append("sortBy", filters.sortBy);

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/plans/filter?${searchParams.toString()}`,
      );
      if (!response.ok) throw new Error("Network response was not ok");
      const result = await response.json();
      return result.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
```

---

## 3. Global Search & Autocomplete Architecture

### Search Sequence Flow

1. User types in the navbar search field.
2. A `useDebounce` hook buffers key entries (delay: **250ms**).
3. The debounced value triggers a React Query fetch on `GET /api/search?q={query}`.
4. The API performs an parallel index lookup on database names for:
   - Countries (limit: 5)
   - Regions (limit: 5)
   - Specific plans (limit: 10)
5. Results are categorized in a glassmorphic drop-down list. Up/Down arrow keys highlight items, and `Enter` navigates to `/esim/[country]`, `/region/[region]`, or `/plans/[slug]`.

---

## 4. Sorting & Filtering Engine

### Client Controls

- **Filtering Parameters**:
  - Region filter (e.g. Europe, Asia, Global)
  - Country filter
  - Data Allowance slider (e.g., 1GB, 5GB, 10GB, 20GB, Unlimited)
  - Validity periods (e.g., 7 Days, 15 Days, 30 Days)
  - Price limit slider
- **Sorting Toggle**:
  - `Price: Low to High` (Primary conversion booster)
  - `Price: High to Low`
  - `Most Popular`

When a user modifies a filter, the state updates the search parameters in the URL (`/destinations?data=10&sort=price_asc`), ensuring the filtering state is bookmarkable and shareable.

---

## 5. Plan Comparison Architecture

The comparison card feature lets users compare up to three plans side-by-side:

### Comparison Parameters

- **Data Allowance**: Compares gigabytes (e.g., 5GB vs 10GB vs 20GB).
- **Validity**: Compares active days (e.g., 7 days vs 30 days).
- **Price per GB**: Calculated as `Price Cents / Data Amount GB` (e.g., $1.20/GB vs $0.90/GB).
- **Network coverage**: Shows local carriers (e.g., Orange/Vodafone vs T-Mobile).
- **Activation method**: Details provisioning steps (e.g., instant QR vs manual setup).

```typescript
export interface ComparisonMatrix {
  plans: Array<{
    id: string;
    name: string;
    price: number;
    dataAmount: number;
    validityDays: number;
    networkType: string;
    pricePerGb: number;
    activationType: string;
  }>;
}
```

---

## 6. Dynamic SEO & Structured Data for Countries

Dynamic pages fetch data on the server first to generate meta headers and rich search result cards:

### Dynamic Sitemap Generator

File: `apps/web/src/app/sitemap.ts`
Generates search-engine index maps dynamically based on countries and plans in the database:

```typescript
import { MetadataRoute } from "next";
import { prisma } from "@birdsim/db";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://birdsim.com";

  // Fetch active country slugs
  const countries = await prisma.country.findMany({
    where: { isActive: true },
    select: { slug: true, updatedAt: true },
  });

  const countryUrls = countries.map((c) => ({
    url: `${baseUrl}/esim/${c.slug}`,
    lastModified: c.updatedAt,
    changeFrequency: "daily" as const,
    priority: 0.8,
  }));

  return [
    { url: baseUrl, lastModified: new Date(), changeFrequency: "daily", priority: 1.0 },
    ...countryUrls,
  ];
}
```
