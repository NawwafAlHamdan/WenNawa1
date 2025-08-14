# Visual Verification Checklist

After applying the theme updates, verify these components and pages match the old site's design:

## 🎨 Global Styling
- [ ] **Fonts Loading**: Verify Google Fonts are loading (Montserrat, Inter, Cairo, Tajawal)
- [ ] **Background Color**: Pure white `#FFFFFF` in light mode
- [ ] **Text Color**: Dark gray `#212121` for main content
- [ ] **Scrollbar**: Hidden across all browsers
- [ ] **Smooth Scrolling**: Enabled for anchor links

## 🏠 Homepage Components

### Navigation
- [ ] **Logo**: Proper size and positioning
- [ ] **Menu Items**: Correct font (Montserrat) and colors
- [ ] **Mobile Menu**: Hamburger icon and slide-out menu
- [ ] **Language Toggle**: Arabic/English switcher
- [ ] **Sticky Header**: Background blur on scroll

### Hero Section
- [ ] **Background**: Video/image with gradient overlay
- [ ] **Overlay Gradient**: Blue to yellow gradient (135deg)
- [ ] **Hero Text**: Large Montserrat headings
- [ ] **CTA Buttons**: Primary blue `#0052CC` with white text
- [ ] **Glass Card Effect**: If hero has cards

### Stats Counters
- [ ] **Number Animation**: Counter animation (2s duration)
- [ ] **Arabic Numbers**: Proper formatting with `.arabic-numbers` class
- [ ] **Background**: Light blue `#F8F9FF` section background

### Programs Grid
- [ ] **Card Styling**: White cards with subtle shadows
- [ ] **Hover Effects**: Smooth transitions
- [ ] **Icons/Images**: Proper sizing
- [ ] **Accent Colors**: Yellow `#FFC857` for highlights

### Testimonial Slider
- [ ] **Carousel Animation**: Smooth sliding
- [ ] **Quote Styling**: Proper typography
- [ ] **Navigation Dots**: Accent yellow when active

### Sponsor Marquee
- [ ] **Infinite Scroll**: Seamless loop animation (20s)
- [ ] **Logo Styling**: Grayscale with hover color effect
- [ ] **Spacing**: Proper gaps between logos

### Footer
- [ ] **Background**: Dark or branded color
- [ ] **Link Colors**: Consistent with theme
- [ ] **Social Icons**: Proper sizing and hover effects
- [ ] **Copyright Text**: Muted color

## 📱 Responsive Design
- [ ] **Mobile Navigation**: Hamburger menu works
- [ ] **Touch Targets**: Minimum 44px height for buttons
- [ ] **Container Padding**: 1rem on mobile
- [ ] **Font Sizes**: Scaled down appropriately
  - [ ] H1: 2rem on mobile
  - [ ] H2: 1.5rem on mobile  
  - [ ] H3: 1.25rem on mobile
- [ ] **Horizontal Scroll**: None (overflow-x hidden)

## 🌐 Bilingual Support
- [ ] **RTL Layout**: Proper when Arabic selected
- [ ] **Arabic Fonts**: Cairo for headings, Tajawal for body
- [ ] **Direction Switching**: `.rtl-support` class working
- [ ] **Number Formatting**: Arabic numerals display correctly

## 📄 Program Pages
- [ ] **Page Headers**: Consistent styling
- [ ] **Content Sections**: Proper spacing and typography
- [ ] **Images**: Proper aspect ratios
- [ ] **Buttons**: Consistent with brand colors

## 📋 Form Pages (Contact, Workshop)
- [ ] **Input Fields**: Border color `#E5E7EB`
- [ ] **Focus States**: Yellow outline `#FFC857`
- [ ] **Submit Buttons**: Primary blue styling
- [ ] **Error Messages**: Red color for errors
- [ ] **Success Messages**: Green or accent color

## 🔐 Admin Pages
- [ ] **Tables**: Proper borders and spacing
- [ ] **Action Buttons**: Consistent styling
- [ ] **Status Badges**: Appropriate colors
- [ ] **Sidebar**: If exists, proper theming

## ⚡ Animations & Interactions
- [ ] **Fade In**: 0.6s ease-in-out on scroll
- [ ] **Slide Up**: 0.8s ease-out for content reveal
- [ ] **Hover States**: All interactive elements
- [ ] **Loading States**: Consistent spinners/skeletons
- [ ] **Transitions**: Smooth color/transform changes

## 🌙 Dark Mode (if implemented)
- [ ] **Background**: Dark `#0A0A0F`
- [ ] **Text**: Light `#FAFAFA`
- [ ] **Cards**: Dark with subtle borders
- [ ] **Contrast**: Sufficient for readability

## 🎯 Brand Consistency
- [ ] **Primary Blue**: `#0052CC` used consistently
- [ ] **Accent Yellow**: `#FFC857` for highlights
- [ ] **Section Backgrounds**: Light blue `#F8F9FF` where needed
- [ ] **Accent Light**: `#FFF9E6` for special sections

## 🐛 Common Issues to Check
- [ ] **Z-index Conflicts**: Modals, dropdowns above content
- [ ] **Image Loading**: Proper fallbacks
- [ ] **Font Flash**: Minimize FOUT/FOIT
- [ ] **Console Errors**: No styling-related errors
- [ ] **CSS Specificity**: No important overrides needed

## 📝 Testing Notes
1. Test in multiple browsers (Chrome, Firefox, Safari, Edge)
2. Test on actual mobile devices, not just responsive mode
3. Test with slow network to see loading states
4. Test keyboard navigation for accessibility
5. Test with screen readers if possible

## ✅ Sign-off
- [ ] Desktop Chrome
- [ ] Desktop Firefox
- [ ] Desktop Safari
- [ ] Mobile iOS Safari
- [ ] Mobile Chrome Android
- [ ] Tablet iPad
- [ ] RTL/Arabic Mode
- [ ] Dark Mode (if applicable)

---

**Note**: Compare side-by-side with old site at each breakpoint to ensure pixel-perfect parity.