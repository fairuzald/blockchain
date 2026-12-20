# Next.js Best Practices - Refactoring Plan

## Overview
Comprehensive refactoring to implement Next.js best practices, improve SEO, extract components, and optimize performance.

---

## 1. SEO Optimization

### ✅ Completed
- [x] Enhanced root layout metadata with comprehensive SEO tags
- [x] Added OpenGraph and Twitter Card metadata
- [x] Configured robots and site verification

### 🔄 In Progress
- [ ] Add page-specific metadata to all routes
- [ ] Implement generateMetadata for dynamic routes
- [ ] Add JSON-LD structured data for events
- [ ] Create sitemap.xml
- [ ] Add robots.txt

### Pages Needing Metadata
1. `/` - Home page (client component - needs conversion or metadata file)
2. `/events` - Events listing
3. `/events/[id]` - Event details (dynamic metadata)
4. `/login`, `/register` - Auth pages
5. `/organizer/*` - Organizer dashboard pages
6. `/venue/*` - Venue management pages
7. `/profile/*` - User profile pages
8. `/tickets/*` - Ticket pages

---

## 2. Component Extraction Strategy

### Large Components to Split (>300 lines)

#### Priority 1: Scanner Pages (~550 lines each)
**Files:**
- `app/(venue)/venue/scan/page.tsx` (550 lines)
- `app/(venue)/venue/events/[id]/scan/page.tsx` (555 lines)

**Components to Extract:**
```
components/venue/scanner/
├── ScannerCamera.tsx          # Camera view with QR scanner
├── ScannerStatsCard.tsx       # Stats HUD (left panel)
├── ScannerLiveFeed.tsx        # Live feed panel (right)
├── ScannerResultModal.tsx     # Scan result popup
├── ScannerManualInput.tsx     # Manual entry form
└── ScannerSimButtons.tsx      # Simulation buttons (dev)
```

#### Priority 2: Analytics Dashboard (515 lines)
**File:** `app/(organizer)/organizer/events/[id]/analytics/page.tsx`

**Components to Extract:**
```
components/analytics/
├── MetricCard.tsx             # Reusable KPI card
├── RevenueChart.tsx           # Area chart component
├── RevenueMixChart.tsx        # Bar chart component
├── PeakHoursHeatmap.tsx       # Activity heatmap
├── RecentTransactions.tsx     # Transaction feed
└── TimeframeSelector.tsx      # Already exists, move to shared
```

#### Priority 3: Dashboard (612 lines)
**File:** `app/(organizer)/organizer/dashboard/page.tsx`

**Components to Extract:**
```
components/dashboard/
├── StatCard.tsx               # Already exists as local component - extract
├── ProfileHeader.tsx          # Banner with cover image
├── SalesChart.tsx             # Sales analytics chart
├── EventCard.tsx              # Upcoming event item
├── ActivityFeed.tsx           # Recent activity list
└── QuickActions.tsx           # Action buttons grid
```

#### Priority 4: Event Form (580+ lines)
**File:** `components/organizer/EventForm.tsx`

**Components to Extract:**
```
components/organizer/event-form/
├── BasicInfoSection.tsx       # Name, description, location
├── DateTimeSection.tsx        # Event date/time picker
├── TicketTiersSection.tsx     # Ticket tier management
├── TaxSection.tsx             # Tax configuration
└── EventFormProvider.tsx      # Form context/state
```

#### Priority 5: Event Detail Pages (400+ lines)
**Files:**
- `app/(app)/events/[id]/page.tsx`
- `app/(venue)/venue/events/page.tsx`

**Components to Extract:**
```
components/events/
├── EventHero.tsx              # Hero section with image
├── EventInfo.tsx              # Date, location, details
├── TicketSelector.tsx         # Ticket tier selection
├── EventStats.tsx             # Capacity, sales stats
├── VenueEventCard.tsx         # Venue-specific event card
└── EventGrid.tsx              # Event listing grid
```

---

## 3. Loading & Error Boundaries

### Missing Files
Create these for better UX:

```
app/
├── loading.tsx                # Root loading
├── error.tsx                  # Root error boundary
├── (app)/
│   ├── events/
│   │   ├── loading.tsx        # Events list skeleton
│   │   └── [id]/
│   │       ├── loading.tsx    # Event detail skeleton
│   │       └── error.tsx      # Event error boundary
│   └── tickets/
│       ├── loading.tsx
│       └── [id]/loading.tsx
├── (organizer)/
│   └── organizer/
│       ├── loading.tsx        # Dashboard skeleton
│       └── events/
│           ├── [id]/
│           │   ├── analytics/loading.tsx
│           │   └── edit/loading.tsx
│           └── create/loading.tsx
└── (venue)/
    └── venue/
        ├── loading.tsx
        └── events/
            ├── loading.tsx
            └── [id]/
                ├── scan/loading.tsx
                └── history/loading.tsx
```

---

## 4. Server vs Client Components

### Convert to Server Components
These are currently client components but don't need to be:

1. **`app/page.tsx`** - Just renders child components, no hooks
   - Make server component
   - Move interactivity to child components

2. **Layout Files** - Check if any use 'use client' unnecessarily
   - Route group layouts should be server components

### Optimize Client Components
Keep client but optimize:
- Lazy load heavy components
- Use React.memo for expensive renders
- Implement proper code splitting

---

## 5. Image Optimization

### Current Issues
- All images using Next.js Image component ✅
- Missing: Priority loading for above-fold images
- Missing: Proper image sizing and responsive srcsets

### Actions
```typescript
// Add to critical images (hero, event cards)
<Image
  src={image}
  alt={alt}
  fill
  priority              // Add this
  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"  // Add this
  className="object-cover"
/>
```

---

## 6. Data Fetching Best Practices

### Current State
- All data is mock/hardcoded
- No actual API calls yet

### When Implementing Real Data
```typescript
// Server Component (app/(app)/events/page.tsx)
async function EventsPage() {
  const events = await fetch('api/events', {
    next: { revalidate: 60 } // ISR every 60s
  })

  return <EventsList events={events} />
}

// With dynamic params
async function EventDetailPage({ params }: { params: { id: string } }) {
  const event = await fetch(`/api/events/${params.id}`, {
    next: { revalidate: 300 }
  })

  return <EventDetail event={event} />
}
```

### Use Suspense for Streaming
```typescript
import { Suspense } from 'react'

<Suspense fallback={<EventSkeleton />}>
  <EventDetails id={id} />
</Suspense>
```

---

## 7. Code Quality Improvements

### Duplicate Code to Extract

#### Stat Cards Pattern (used 10+ times)
Create shared component:
```typescript
// components/shared/StatCard.tsx
interface StatCardProps {
  icon: LucideIcon
  label: string
  value: string | number
  trend?: {
    value: string
    direction: 'up' | 'down' | 'neutral'
  }
  className?: string
}
```

#### Modal Pattern (scan results, confirmations)
```typescript
// components/shared/Modal.tsx
// Reusable modal with status variants
```

#### Badge with Status (used everywhere)
```typescript
// components/shared/StatusBadge.tsx
type Status = 'active' | 'pending' | 'cancelled' | 'admitted' | 'rejected'
```

---

## 8. Performance Optimizations

### Bundle Size
- [ ] Implement dynamic imports for charts (Recharts is heavy)
- [ ] Lazy load QR scanner component
- [ ] Code split by route group

```typescript
// Dynamic import for heavy components
const AnalyticsChart = dynamic(
  () => import('@/components/analytics/RevenueChart'),
  { loading: () => <ChartSkeleton /> }
)
```

### Fonts
- [x] Using next/font for Poppins ✅
- [ ] Add font-display: swap
- [ ] Preload critical fonts

---

## 9. Accessibility Improvements

### Required
- [ ] Add proper ARIA labels to interactive elements
- [ ] Ensure keyboard navigation works
- [ ] Add skip-to-content link
- [ ] Proper focus management in modals
- [ ] Color contrast audit

---

## 10. TypeScript Improvements

### Current Issues
- Some `any` types in EventForm zodResolver
- Missing types for mock data

### Actions
- [ ] Create proper types for all entities
- [ ] Move types to `@/types/` directory
- [ ] Remove all `any` types

```typescript
// types/event.ts
export interface Event {
  id: string
  name: string
  date: Date
  location: string
  // ... full type definition
}

// types/ticket.ts
export interface Ticket {
  // ...
}
```

---

## 11. Directory Structure Improvements

### Proposed Structure
```
components/
├── shared/           # Reusable across all features
│   ├── StatCard.tsx
│   ├── Modal.tsx
│   ├── StatusBadge.tsx
│   └── Skeleton.tsx
├── analytics/        # Analytics-specific
├── dashboard/        # Dashboard-specific
├── events/           # Event-related
├── landing/          # Landing page (already exists)
├── organizer/        # Organizer features
│   └── event-form/   # Event form sub-components
├── profile/          # Profile features (already exists)
├── tickets/          # Ticket features (already exists)
├── venue/            # Venue features
│   └── scanner/      # Scanner sub-components
├── elements/         # Basic UI elements (already exists)
└── ui/              # shadcn components (already exists)
```

---

## 12. SEO Structured Data

### JSON-LD for Events
```typescript
// Add to event detail pages
<script
  type="application/ld+json"
  dangerouslySetInnerHTML={{
    __html: JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Event',
      name: event.name,
      startDate: event.date,
      location: {
        '@type': 'Place',
        name: event.location,
        address: event.address
      },
      offers: {
        '@type': 'Offer',
        price: event.price,
        priceCurrency: 'IDR',
        availability: 'https://schema.org/InStock',
        url: `https://tixchain.com/events/${event.id}`
      }
    })
  }}
/>
```

---

## Implementation Priority

### Phase 1: Critical (Week 1)
1. ✅ Root layout SEO metadata
2. Add loading.tsx files to all routes
3. Add error.tsx files to key routes
4. Extract scanner components (most complex)

### Phase 2: High Impact (Week 2)
5. Extract analytics dashboard components
6. Extract event form components
7. Add page-specific metadata
8. Implement structured data

### Phase 3: Polish (Week 3)
9. Extract remaining large components
10. Optimize images with priority/sizes
11. Add accessibility improvements
12. Performance optimizations

### Phase 4: Final (Week 4)
13. Complete typography fixes
14. TypeScript strict mode
15. Full audit and testing
16. Documentation

---

## Success Metrics

- [ ] All pages < 250 lines
- [ ] Lighthouse SEO score > 95
- [ ] All pages have metadata
- [ ] No client components that should be server
- [ ] Loading states on all async routes
- [ ] Error boundaries on all routes
- [ ] Bundle size reduced by 30%
- [ ] First Contentful Paint < 1.5s

---

## Notes

- Keep mobile-first approach
- Maintain existing design system
- Don't break existing functionality
- Test thoroughly after each extraction
- Update imports across codebase
- Run build after major changes
