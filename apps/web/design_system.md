# BirdSIM Landing Page & Design System Architecture

This document defines the Design System, Landing Page Wireframe, Folder Layout, Animation Strategy, and SEO Architecture for the BirdSIM Next.js 15 web client.

---

## 1. Design Tokens & Color System

To achieve a dark-mode-first premium layout (similar to Linear, Vercel, and Stripe), HEX brand colors are mapped to Tailwind-compatible HSL variables.

### Color Mapping (CSS variables)

```css
@theme {
  --background: 222 47% 6%; /* Dark space-gray backing */
  --foreground: 0 0% 100%; /* True white */

  --primary: 210 73% 15%; /* #0A2540 (Deep Navy base) */
  --primary-foreground: 0 0% 100%;

  --secondary: 222 47% 11%; /* #0F172A (Slate-Dark Card background) */
  --secondary-foreground: 215 20% 90%;

  --accent: 216 100% 40%; /* #0052CC (Brilliant Blue CTA) */
  --accent-foreground: 0 0% 100%;

  --accent-light: 194 100% 50%; /* #00C2FF (Vibrant Cyan border highlight) */

  --muted: 215 25% 65%; /* #94A3B8 (Slate Muted text) */
  --muted-foreground: 215 15% 50%;

  --success: 142 71% 45%; /* #22C55E (Green active status) */
  --error: 0 84% 60%; /* #EF4444 (Red alerts) */

  --border: 217 20% 15%; /* Subtle outline border */
  --input: 217 20% 12%; /* Form background input */
  --ring: 216 100% 40%; /* Blue focus outline */

  --radius: 0.75rem; /* Rounded-xl border style */
}
```

### Typography Scale

Typography uses the **Geist** font family. It is configured to scale responsively based on screen sizes:

| Name           | Mobile Scale (Text / Leading) | Desktop Scale (Text / Leading) | Font Weight     | Usage                     |
| :------------- | :---------------------------- | :----------------------------- | :-------------- | :------------------------ |
| **Display XL** | 3rem (48px) / 1.1             | 4.5rem (72px) / 1.1            | 800 (ExtraBold) | Hero Headlines            |
| **Display LG** | 2.25rem (36px) / 1.2          | 3.5rem (56px) / 1.2            | 700 (Bold)      | Section Headers           |
| **Heading**    | 1.875rem (30px) / 1.25        | 2.5rem (40px) / 1.25           | 700 (Bold)      | Card titles, CTAs         |
| **Subheading** | 1.25rem (20px) / 1.4          | 1.5rem (24px) / 1.4            | 500 (Medium)    | Section introductions     |
| **Body**       | 0.9375rem (15px) / 1.6        | 1rem (16px) / 1.6              | 400 (Regular)   | Paragraphs, lists         |
| **Caption**    | 0.75rem (12px) / 1.5          | 0.8125rem (13px) / 1.5         | 500 (Medium)    | Small details, badge tags |

---

## 2. Folder Structure

```
apps/web/src/
├── app/
│   ├── layout.tsx              # HTML/Body setup, font injection, providers
│   ├── page.tsx                # Landing Page entry point
│   ├── esim/
│   │   └── [country]/
│   │       ├── page.tsx        # Dynamic Country Landing page
│   │       └── layout.tsx      # Target country metadata context
│   └── sitemap.ts              # Dynamic sitemap generator matching db countries
│
├── components/                 # Component Library
│   ├── ui/                     # Primitives (shadcn/ui wraps)
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── input.tsx
│   │   ├── accordion.tsx
│   │   └── dialog.tsx
│   │
│   ├── landing/                # Section modules
│   │   ├── navigation.tsx
│   │   ├── hero.tsx
│   │   ├── trust-bar.tsx
│   │   ├── popular-destinations.tsx
│   │   ├── how-it-works.tsx
│   │   ├── features.tsx
│   │   ├── coverage-map.tsx
│   │   ├── testimonials.tsx
│   │   ├── faq.tsx
│   │   └── footer.tsx
│   │
│   └── shared/                 # Customized blocks
│       ├── country-card.tsx
│       ├── feature-card.tsx
│       ├── testimonial-card.tsx
│       ├── search-input.tsx
│       └── skeleton-loader.tsx
│
├── hooks/                      # Custom hooks (e.g., scroll state, search filter)
├── lib/                        # Helpers (Tailwind class-merger utils)
└── constants/                  # Static copy arrays (FAQ list, links, trust items)
```

---

## 3. Reusable Component Specifications

### 1. Button component

- **Primary**: Violet-blue accent gradient (`bg-gradient-to-r from-[#0052CC] to-[#00C2FF]`), hover scaling (`hover:scale-[1.02]`), text-white.
- **Secondary**: Slate dark background (`bg-[#0F172A] border border-[#217 20% 15%]`), hover bright border highlight (`hover:border-[#00C2FF]`), text-white.
- **Ghost**: Transparent backdrop, hover text highlight, simple link spacing.

### 2. CountryCard component

- Displays destination preview grids.
- **Props**: `name: string`, `flagCode: string`, `slug: string`, `startingPriceCents: number`, `coverageProvider: string`.
- **UI Details**: Glassmorphic panel containing flag image, bold country name, muted coverage provider details, and "Starting from $X.XX" pricing tags. Hover reveals a subtle glow behind borders using the Accent Light color.

### 3. FeatureCard component

- Premium cards utilizing Bento Grid layouts.
- **Props**: `title: string`, `description: string`, `icon: ReactNode`, `className?: string`.
- **UI Details**: Dark slate backdrop with inner border shadows. Displays custom vector icons and typography mappings.

---

## 4. Landing Page Wireframe Layout

### Section 1: Navigation

- **UX Goal**: Keep conversion paths clear while scrolling.
- **Visuals**: Transparent glass backdrop (`backdrop-blur-md bg-opacity-20 bg-[#0A2540]`) sticky navigation header.
- **Layout**: Logo on left, navigation links centered, Login button and "Get eSIM" CTA on right.

### Section 2: Hero Section

- **UX Goal**: Clarify product value above the fold and drive immediate search interactions.
- **Layout**: Two-column layout (Split: 60% Left text details, 40% Right illustration).
- **Left Column**:
  - Text badge: "Introducing eSIM Global Connection".
  - Headline: "Stay Connected Anywhere in the World" (Display XL size, gradient text).
  - Subheading: "Instant eSIM activation in 190+ countries. Buy, scan and connect in seconds." (Muted Text color).
  - Search Input: Live lookup box displaying matched destinations on keystroke.
  - Buttons: "Get eSIM" and "View Destinations".
- **Right Column**: Interactive 3D phone mockup highlighting a dynamic world-map glowing connection nodes.

### Section 3: Trust Bar

- **UX Goal**: Mitigate bounce rates.
- **Layout**: 4-column horizontal list.
- **Features**: `190+ Countries`, `Instant Delivery`, `24/7 Support`, `Secure Payments`.

### Section 4: Popular Destinations

- **UX Goal**: Provide quick click-to-buy actions for top destinations.
- **Layout**: 3x2 Grid of `CountryCard` components (Dubai, Thailand, Japan, Singapore, USA, Europe).

### Section 5: How It Works

- **UX Goal**: Explain the simplicity of eSIM setup to non-technical users.
- **Layout**: Progress timeline layout displaying four sequential step illustrations (Choose -> Purchase -> Scan -> Connect).

### Section 6: Features Section

- **UX Goal**: Detail BirdSIM's features and reliability.
- **Layout**: Bento-grid showcase card layout highlighting global connectivity, instant activation, and secure checkouts.

### Section 7: Coverage Map

- **UX Goal**: Visually validate BirdSIM's global network footprint.
- **Layout**: Vector SVG world map. Active countries display cyan glow points, while regions highlight on cursor hovers.

### Section 8: Testimonials

- **UX Goal**: Social proof to build trust.
- **Layout**: 3-column masonry grid of traveler quotes containing avatar photos, verified tags, and star ratings.

### Section 9: FAQ Accordion

- **UX Goal**: Address purchase objections directly.
- **Layout**: Clean accordion-styled FAQ questions covering compatibility, top-ups, and activation details.

### Section 10: Final CTA

- **UX Goal**: Capitalize on landing page momentum.
- **Layout**: Centered banner container with subtle cyan gradient halo backdrops. Prominent "Buy eSIM" CTA button.

### Section 11: Footer

- **Layout**: Clean, low-contrast multi-column footer containing legal, blog, pricing, and contact links.

---

## 5. Animation Strategy (Framer Motion)

BirdSIM keeps motion clean, fast, and subtle to maintain a premium feel. Avoid overly bouncy transitions.

### Key Motion Variants

```typescript
// Fade in and slide up when scrolled into view
export const revealVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
};

// Subtle hover lift for cards
export const hoverLiftVariants = {
  hover: {
    y: -8,
    scale: 1.01,
    boxShadow: "0 20px 40px rgba(0, 194, 255, 0.08)",
    transition: { duration: 0.3, ease: "easeOut" },
  },
};

// Pulsing CTA glow
export const ctaGlowVariants = {
  animate: {
    boxShadow: ["0 0 0 0 rgba(0, 194, 255, 0.4)", "0 0 0 12px rgba(0, 194, 255, 0)"],
    transition: {
      repeat: Infinity,
      duration: 2.0,
      ease: "easeInOut",
    },
  },
};
```

---

## 6. SEO & Metadata Architecture

Each country-specific page (`/esim/[country]`) requires dynamic metadata generation to rank high in organic search results.

### Dynamic OpenGraph & Metadata Setup

File: `apps/web/src/app/esim/[country]/page.tsx`

```typescript
import { Metadata } from "next";
import { prisma } from "@birdsim/db";

interface Props {
  params: Promise<{ country: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country } = await params;

  // Lookup target country detail from database
  const details = await prisma.country.findUnique({
    where: { slug: country },
  });

  if (!details) {
    return { title: "eSIM Plans | BirdSIM" };
  }

  const title = `Best eSIM for ${details.name} (from $4.90) | BirdSIM`;
  const description = `Get instant digital eSIM connectivity in ${details.name}. Compare affordable high-speed prepaid plans. Scan the QR code to activate and connect instantly.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      url: `https://birdsim.com/esim/${country}`,
      images: [
        {
          url: `https://birdsim.com/api/og/esim?country=${country}`,
          width: 1200,
          height: 630,
          alt: `BirdSIM ${details.name} eSIM`,
        },
      ],
    },
  };
}
```

### JSON-LD Structured Data Schema

Dynamic pages inject a Product Schema to enable rich snippets in search results:

```html
<script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": "eSIM for {{countryName}}",
    "description": "Prepaid digital mobile data eSIM plans for tourists traveling to {{countryName}}.",
    "brand": {
      "@type": "Brand",
      "name": "BirdSIM"
    },
    "offers": {
      "@type": "AggregateOffer",
      "priceCurrency": "USD",
      "lowPrice": "4.90",
      "highPrice": "49.00",
      "offerCount": "4"
    }
  }
</script>
```

---

## 7. Accessibility Checklist (WCAG 2.1 AA Compliance)

1. **Contrast Control**: Text and layout background pairings must maintain a minimum contrast ratio of **4.5:1** (checked using accessibility linter rules).
2. **Keyboard Traversal**: All interactive components (search fields, pricing plan selectors, accordion tabs) must support outline focus states and be navigable using standard `Tab`, `Space`, `Enter`, and arrow keys.
3. **Screen Reader Integration**:
   - Every input has explicit `aria-describedby` mappings or visual labels.
   - Flag elements use detailed descriptive text strings instead of visual image descriptions.
   - Dynamic search results alert screen readers of changes using `aria-live="polite"` tags.
