# Page Mapping Plan: Old Site → Next.js App Router

## 1. Page Mapping Table

| Old Path | New Path | Layout Segment | Auth Required | Status |
|----------|----------|----------------|---------------|---------|
| `/` | `/app/page.tsx` | Root Layout | No | Static |
| `/privacy-policy` | `/app/privacy-policy/page.tsx` | Root Layout | No | Static |
| `/terms-of-service` | `/app/terms-of-service/page.tsx` | Root Layout | No | Static |
| `/programs/nawa-career` | `/app/programs/nawa-career/page.tsx` | Programs Layout | No | Static |
| `/programs/nawa-conferences` | `/app/programs/nawa-conferences/page.tsx` | Programs Layout | No | Static |
| `/programs/saudi-mun-association` | `/app/programs/saudi-mun-association/page.tsx` | Programs Layout | No | Static |
| `/programs/consulting-training-program` | `/app/programs/consulting-training-program/page.tsx` | Programs Layout | No | Static |
| `/programs/nawa-workshop` | `/app/programs/nawa-workshop/page.tsx` | Programs Layout | No | Static |
| `/admin/login` | `/app/login/page.tsx` | Auth Layout | No | SSR |
| `/admin` | `/app/admin/page.tsx` | Admin Layout | Yes | SSR |
| 404 Page | `/app/not-found.tsx` | Root Layout | No | Static |

### Existing Pages in New App (Already Implemented)
- `/app/admin/contacts/page.tsx` - Contact submissions management
- `/app/admin/newsletters/page.tsx` - Newsletter subscriber management  
- `/app/admin/workshops/page.tsx` - Workshop registration management
- `/app/contact/page.tsx` - Contact form page
- `/app/workshop/page.tsx` - Workshop registration page
- `/app/register/page.tsx` - User registration (auth)
- `/app/protected/page.tsx` - Protected route example

## 2. Missing Pages & Required Redirects

### Missing Pages (Need to Create)
1. **Home page sections** - Currently minimal, needs full content migration
2. **Privacy Policy page** (`/app/privacy-policy/page.tsx`)
3. **Terms of Service page** (`/app/terms-of-service/page.tsx`)
4. **All Program pages** under `/app/programs/`:
   - `nawa-career/page.tsx`
   - `nawa-conferences/page.tsx`
   - `saudi-mun-association/page.tsx`
   - `consulting-training-program/page.tsx`
   - `nawa-workshop/page.tsx`
5. **Programs layout** (`/app/programs/layout.tsx`)

### Required Redirects
```typescript
// In next.config.js or middleware.ts
const redirects = [
  {
    source: '/admin/login',
    destination: '/login',
    permanent: true
  }
]
```

### API Routes Comparison
| Old API (Server Routes) | New API Route | Status |
|------------------------|---------------|---------|
| Newsletter endpoints | `/api/newsletter/*` | ✅ Implemented |
| Contact endpoints | `/api/contact/*` | ✅ Implemented |
| Workshop endpoints | `/api/workshop/*` | ✅ Implemented |
| Auth endpoints | `/api/auth/*` | ✅ Implemented (NextAuth) |
| Storage/uploads | Not migrated | ❌ Needs implementation |

## 3. File Migration Checklist

### Essential Files to Copy/Migrate

#### Components (from `/client/src/components/`)
- [ ] `sections/Hero.tsx` → Migrate to Next.js components
- [ ] `sections/Navigation.tsx` → Adapt for App Router navigation
- [ ] `sections/Footer.tsx` → Copy with Next.js Link updates
- [ ] `sections/ElevatorPitch.tsx` → Copy and adapt
- [ ] `sections/StatsCounters.tsx` → Copy and adapt
- [ ] `sections/ProgramsGrid.tsx` → Copy and adapt
- [ ] `sections/RecentWorks.tsx` → Copy and adapt
- [ ] `sections/TestimonialSlider.tsx` → Copy and adapt
- [ ] `sections/SponsorMarquee.tsx` → Copy and adapt
- [ ] `sections/Contact.tsx` → Already exists, may need style updates
- [ ] `sections/NewsletterSignup.tsx` → Already exists as `newsletter-signup.tsx`

#### UI Components (from `/client/src/components/ui/`)
- [ ] Already have shadcn/ui components - check for any custom ones needed

#### Data & Content (from `/client/src/`)
- [ ] `data/content.ts` → Essential for all page content
- [ ] `data/translations.ts` → For bilingual support (Arabic/English)

#### Contexts & Hooks
- [ ] `contexts/LanguageContext.tsx` → Adapt for Next.js App Router
- [ ] `hooks/use-analytics.tsx` → Adapt for Next.js analytics
- [ ] `hooks/use-mobile.tsx` → Copy if needed
- [ ] `hooks/use-toast.ts` → Already exists

#### Styling
- [ ] `index.css` → Merge custom styles with `globals.css`
- [ ] Check Tailwind config differences

#### Assets to Copy
- [ ] `/attached_assets/` → All images and PDFs
  - [ ] CTP images (`CTP_imgs/*.webp`)
  - [ ] Partner logos (`CTP_Partners/*.webp`, `partnerr-logos/*.webp`)
  - [ ] Nawa logos and backgrounds
  - [ ] PDF documents (CTP-NAWA.pdf, NawaEQ.pdf)
- [ ] `/public/assets/` → Static assets
  - [ ] `nawa-logo-new.png`
  - [ ] `nawa-logo.png`
  - [ ] `background.png`
  - [ ] `nawa-sponsor.pdf`
- [ ] `/public/favicon.ico` → Check if newer version needed
- [ ] `/public/og-image.webp` → Open Graph image
- [ ] `/public/robots.txt` → SEO file
- [ ] `/public/sitemap.xml` → Update for new routes

#### Configuration Files
- [ ] Environment variables from old `.env` files
- [ ] Google Analytics configuration
- [ ] Any API keys or third-party service configs

### Database Schema
- [ ] Review `/shared/schema.ts` vs `/lib/schema.ts` for any missing tables/fields
- [ ] Check if storage/file upload schema is needed

### Server-Side Logic
- [ ] Review `/server/storage.ts` for file upload implementation
- [ ] Review `/server/email.ts` for email sending logic
- [ ] Check authentication differences between custom auth and NextAuth

## 4. Migration Priority Order

1. **Phase 1: Core Pages & Navigation**
   - Home page with all sections
   - Navigation component
   - Footer component
   - Language switching functionality

2. **Phase 2: Program Pages**
   - Create programs layout
   - Migrate all 5 program pages
   - ProgramsGrid component

3. **Phase 3: Legal Pages**
   - Privacy Policy
   - Terms of Service

4. **Phase 4: Assets & Styling**
   - Copy all images and PDFs
   - Merge custom CSS
   - Ensure pixel-perfect styling

5. **Phase 5: Features & Enhancements**
   - Analytics integration
   - File upload/storage if needed
   - SEO optimizations (sitemap, robots.txt)

## Notes
- The new app already has NextAuth for authentication vs custom auth in old app
- Admin functionality is more modular in new app (separate pages for contacts, newsletters, workshops)
- Consider using Next.js Image component for all images for optimization
- Implement proper loading states and error boundaries
- Add proper TypeScript types for all migrated components