# Component Refactor Map

## 🎨 New Components Created

### Core Layout Components

#### 1. **Navigation** (`components/navigation.tsx`)
- Transparent navigation with glass morphism on scroll
- Language switcher (EN/AR)
- Mobile responsive hamburger menu
- Smooth scroll to sections
- "Become a Sponsor" CTA button

**Used in:**
- Main layout (`app/layout.tsx`)
- All pages requiring top navigation

#### 2. **Footer** (`components/footer.tsx`)
- Multi-column layout with brand info
- Social media links
- Contact information
- Quick navigation links
- Programs list
- RTL support for Arabic

**Used in:**
- Main layout (`app/layout.tsx`)
- All pages requiring footer

#### 3. **Hero** (`components/hero.tsx`)
- Full-screen hero section
- Gradient overlay on background
- Animated text entrance
- CTA button with glass morphism
- Responsive typography

**Used in:**
- Homepage (`app/page.tsx`)
- Landing pages

### UI Components

#### 4. **ProgramCard** (`components/ui/program-card.tsx`)
- Icon with gradient background
- Feature list with checkmarks
- Hover animations
- Learn more link
- RTL support

**Used in:**
- Programs grid section
- `/programs` page
- Homepage programs showcase

#### 5. **SectionHeading** (`components/ui/section-heading.tsx`)
- Consistent section titles
- Optional subtitle
- Centered alignment
- Responsive sizing

**Used in:**
- All major page sections
- Programs, About, Impact sections

#### 6. **PrimaryButton** (`components/ui/primary-button.tsx`)
- Three variants: primary, accent, white
- Three sizes: sm, md, lg
- Optional icon support
- Consistent hover/focus states

**Used in:**
- CTAs throughout the site
- Forms
- Navigation actions

#### 7. **GlassCard** (`components/ui/glass-card.tsx`)
- Glass morphism effect
- Backdrop blur
- Semi-transparent background
- Optional click handler

**Used in:**
- Feature cards
- Testimonials
- Stats displays

### Context & Providers

#### 8. **LanguageContext** (`components/language-context.tsx`)
- Language state management (EN/AR)
- Translation function `t()`
- Direction handling (LTR/RTL)
- Font switching

**Used in:**
- Root layout wrapper
- All components needing translations

## 📄 Page Usage Matrix

| Page | Navigation | Footer | Hero | ProgramCard | SectionHeading | PrimaryButton | GlassCard |
|------|------------|--------|------|-------------|----------------|---------------|-----------|
| Homepage | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Programs List | ✅ | ✅ | ❌ | ✅ | ✅ | ✅ | ❌ |
| Program Detail | ✅ | ✅ | ✅ | ❌ | ✅ | ✅ | ✅ |
| Contact | ✅ | ✅ | ❌ | ❌ | ✅ | ✅ | ❌ |
| Workshop | ✅ | ✅ | ❌ | ❌ | ✅ | ✅ | ❌ |
| Admin Pages | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ |

## 🔄 Migration from Old Components

### Old → New Component Mapping

| Old Component | New Component | Changes |
|--------------|--------------|---------|
| `sections/Navigation.tsx` | `navigation.tsx` | Next.js Link, Image optimization |
| `sections/Footer.tsx` | `footer.tsx` | Next.js Link, simplified structure |
| `sections/Hero.tsx` | `hero.tsx` | Next.js Image, simplified gradient |
| `sections/ProgramsGrid.tsx` | `ui/program-card.tsx` | Extracted card component |
| `ui/SectionHeading.tsx` | `ui/section-heading.tsx` | Simplified props |
| Custom buttons | `ui/primary-button.tsx` | Unified button component |
| Various cards | `ui/glass-card.tsx` | Reusable glass effect |

## 🎯 Implementation Checklist

### Phase 1: Core Components ✅
- [x] Navigation component
- [x] Footer component
- [x] Hero component
- [x] Language context

### Phase 2: UI Components ✅
- [x] ProgramCard component
- [x] SectionHeading component
- [x] PrimaryButton component
- [x] GlassCard component

### Phase 3: Page Integration (Next Steps)
- [ ] Update `app/layout.tsx` to use Navigation and Footer
- [ ] Update `app/page.tsx` to use Hero and other components
- [ ] Create `/programs` pages using ProgramCard
- [ ] Implement smooth scrolling sections
- [ ] Add loading states and animations

### Phase 4: Advanced Features
- [ ] Add scroll-based navigation highlighting
- [ ] Implement sticky navigation with background
- [ ] Add page transitions
- [ ] Implement lazy loading for images

## 🎨 Styling Consistency

All components follow the design system:
- **Colors**: Primary (#0052CC), Accent (#FFC857)
- **Typography**: Montserrat for headings, Inter for body
- **Spacing**: Consistent padding/margins using Tailwind
- **Animations**: fade-in, slide-up, hover effects
- **Responsive**: Mobile-first approach with breakpoints

## 🌐 Internationalization

All components support:
- Arabic/English translations via `t()` function
- RTL/LTR layout switching
- Font family switching based on language
- Proper text alignment and spacing

## 📦 Component Dependencies

```
language-context.tsx
  ↓
navigation.tsx, footer.tsx, hero.tsx
  ↓
ui/program-card.tsx, ui/section-heading.tsx
  ↓
ui/primary-button.tsx, ui/glass-card.tsx
```

## 🚀 Next Steps

1. **Install required dependencies:**
   ```bash
   pnpm add lucide-react
   ```

2. **Update main layout:**
   - Add LanguageProvider wrapper
   - Include Navigation and Footer

3. **Update homepage:**
   - Replace with new Hero component
   - Add program cards grid
   - Implement smooth scrolling sections

4. **Create program pages:**
   - Use consistent layout
   - Implement program detail views
   - Add registration/contact forms