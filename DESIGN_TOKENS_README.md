# Design Tokens Mapping: Old Site → New Next.js App

## Brand Colors

### Primary Colors
| Token | Old Value | New Value | Usage |
|-------|-----------|-----------|--------|
| Primary Blue | `#0052CC` / `hsl(207, 90%, 40%)` | Same | Main brand color, CTAs, links |
| Accent Yellow | `#FFC857` / `hsl(45, 100%, 66%)` | Same | Highlights, secondary CTAs |
| Text Dark | `#212121` / `hsl(213, 27%, 13%)` | Same | Main text color |
| Background Light | `#F8F9FF` / `hsl(224, 100%, 98%)` | Same | Section backgrounds |
| Accent Light | `#FFF9E6` / `hsl(45, 100%, 96%)` | Same | Light accent backgrounds |

### System Colors
| Token | CSS Variable | Light Mode | Dark Mode |
|-------|--------------|------------|-----------|
| Background | `--background` | `hsl(0, 0%, 100%)` | `hsl(240, 10%, 4%)` |
| Foreground | `--foreground` | `hsl(213, 27%, 13%)` | `hsl(0, 0%, 98%)` |
| Muted | `--muted` | `hsl(240, 5%, 96%)` | `hsl(240, 4%, 16%)` |
| Border | `--border` | `hsl(214, 13%, 90%)` | `hsl(240, 4%, 16%)` |
| Card | `--card` | `hsl(0, 0%, 100%)` | `hsl(240, 10%, 4%)` |

## Typography

### Font Families
| Usage | Font Stack | CSS Class |
|-------|------------|-----------|
| Headings (English) | `'Montserrat', sans-serif` | `font-montserrat` |
| Body Text | `'Inter', sans-serif` | `font-inter` |
| Headings (Arabic) | `'Cairo', sans-serif` | `font-cairo` |
| Body (Arabic) | `'Tajawal', sans-serif` | `font-tajawal` |

### Font Weights
- Regular: 400
- Medium: 500
- Semibold: 600
- Bold: 700

### Responsive Type Scale
| Element | Desktop | Mobile |
|---------|---------|--------|
| H1 | Default Tailwind | `2rem / 1.2` |
| H2 | Default Tailwind | `1.5rem / 1.3` |
| H3 | Default Tailwind | `1.25rem / 1.4` |

## Spacing & Layout

### Border Radius
| Token | Variable | Value |
|-------|----------|-------|
| Default | `--radius` | `0.5rem` |
| Large | `rounded-lg` | `var(--radius)` |
| Medium | `rounded-md` | `calc(var(--radius) - 2px)` |
| Small | `rounded-sm` | `calc(var(--radius) - 4px)` |

### Containers
| Class | Usage |
|-------|-------|
| `.container` | Standard max-width container with padding |
| `.container-full` | Full width container without padding |
| `.full-width` | Breaks out of container to full viewport width |
| `.full-height` | Minimum 100vh height |

## Effects & Animations

### Glass Morphism
```css
.glass-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
}
```

### Hero Overlay Gradient
```css
background: linear-gradient(135deg, 
  rgba(0, 82, 204, 0.8) 0%, 
  rgba(0, 82, 204, 0.6) 50%, 
  rgba(255, 200, 87, 0.3) 100%
);
```

### Animations
| Animation | Duration | Usage |
|-----------|----------|--------|
| `fade-in` | 0.6s | Element entrance |
| `slide-up` | 0.8s | Content reveal |
| `counter` | 2s | Number animations |
| `scroll` / `marquee` | 20s infinite | Logo carousels |

## Accessibility

### Focus States
- Outline: `2px solid #FFC857`
- Offset: `2px`

### Touch Targets
- Minimum size: `44px x 44px` on mobile

## Bilingual Support

### RTL Classes
- `.rtl-support` - Automatic direction switching
- `.arabic-numbers` - Proper Arabic numeral formatting

### Language-Specific Fonts
- Auto-switches fonts when `lang="ar"` is set
- Headings use Cairo for Arabic
- Body text uses Tajawal for Arabic

## Special Features

### Scrollbar Hiding
- Hidden across all browsers
- `.scrollbar-hide` utility class available

### Mobile Optimizations
- Container padding: `1rem` on mobile
- Overflow-x hidden to prevent horizontal scroll
- Responsive heading sizes

## Usage Examples

### Brand Button
```jsx
<button className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-lg px-4 py-2">
  Get Started
</button>
```

### Accent Card
```jsx
<div className="glass-card rounded-lg p-6 bg-accent-light">
  <h3 className="font-montserrat text-2xl">Feature Title</h3>
</div>
```

### Arabic Content
```jsx
<div dir="rtl" lang="ar" className="rtl-support">
  <h1 className="font-cairo">عنوان رئيسي</h1>
  <p className="font-tajawal">نص عربي</p>
</div>
```

### Animated Section
```jsx
<section className="animate-fade-in">
  <div className="animate-slide-up">Content</div>
</section>
```

## Migration Notes

All design tokens have been successfully migrated from the old site to maintain pixel-perfect visual parity. The CSS variables system allows for easy theme switching and consistent styling across the application.