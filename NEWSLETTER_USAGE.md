# Newsletter Signup Component Usage

## Overview

The `NewsletterSignup` component is a reusable, fully-featured email signup form with three different variants and comprehensive customization options.

## Basic Usage

```jsx
import { NewsletterSignup } from '../components/newsletter-signup';

// Default variant with full styling
<NewsletterSignup />
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `variant` | `'default' \| 'compact' \| 'inline'` | `'default'` | Display variant |
| `className` | `string` | `''` | Additional CSS classes |
| `placeholder` | `string` | `'Enter your email address'` | Input placeholder text |
| `buttonText` | `string` | `'Subscribe'` | Subscribe button text |
| `title` | `string` | `undefined` | Optional title (not shown in inline variant) |
| `description` | `string` | `undefined` | Optional description (not shown in inline variant) |
| `showLabels` | `boolean` | `true` | Show form labels |

## Usage Examples

### 1. Default Variant (Homepage)
Full-featured signup with title, description, and privacy notice:

```jsx
<NewsletterSignup
  title="Stay Updated"
  description="Get the latest updates and news delivered to your inbox."
  placeholder="Enter your email"
  buttonText="Subscribe"
/>
```

### 2. Compact Variant (Sidebar/Widget)
Smaller size, perfect for sidebars or widget areas:

```jsx
<NewsletterSignup
  variant="compact"
  title="Newsletter"
  description="Weekly updates"
  placeholder="Your email"
  buttonText="Join"
  className="max-w-sm"
/>
```

### 3. Inline Variant (Footer/Banner)
Horizontal layout, minimal styling:

```jsx
<NewsletterSignup
  variant="inline"
  placeholder="Enter email for updates"
  buttonText="Subscribe"
  showLabels={false}
  className="max-w-lg"
/>
```

### 4. Custom Styling
With additional custom classes:

```jsx
<NewsletterSignup
  variant="default"
  title="Join Our Community"
  description="Be the first to know about new features and updates."
  className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200"
/>
```

## Implementation Examples

### In a Hero Section
```jsx
export default function HomePage() {
  return (
    <div className="hero-section">
      <h1>Welcome to Our Platform</h1>
      <p>Build amazing things with our tools</p>
      
      <div className="w-full max-w-md mx-auto">
        <NewsletterSignup
          title="Stay in the Loop"
          description="Get weekly updates on new features and tips."
        />
      </div>
    </div>
  );
}
```

### In a Sidebar
```jsx
export default function BlogLayout({ children }) {
  return (
    <div className="flex">
      <main className="flex-1">{children}</main>
      <aside className="w-80 p-6">
        <NewsletterSignup
          variant="compact"
          title="Weekly Digest"
          description="Never miss a post"
        />
      </aside>
    </div>
  );
}
```

### In a Footer
```jsx
export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white py-12">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-3 gap-8">
          <div>
            <h3>Company Info</h3>
            {/* ... */}
          </div>
          <div>
            <h3>Quick Links</h3>
            {/* ... */}
          </div>
          <div>
            <NewsletterSignup
              variant="inline"
              placeholder="Email for updates"
              buttonText="Subscribe"
              showLabels={false}
              className="text-black"
            />
          </div>
        </div>
      </div>
    </footer>
  );
}
```

### In a Modal/Popup
```jsx
import { useState } from 'react';

export default function NewsletterModal() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="modal">
      <div className="modal-content max-w-md">
        <button onClick={() => setIsOpen(false)}>×</button>
        <NewsletterSignup
          title="Before You Go..."
          description="Join 1000+ subscribers getting weekly insights."
          buttonText="Get Free Updates"
        />
      </div>
    </div>
  );
}
```

## API Integration

The component automatically integrates with your `/api/newsletter` endpoint. It expects:

**POST /api/newsletter**
```json
{
  "email": "user@example.com"
}
```

**Response Format:**
```json
{
  "success": true,
  "message": "Successfully subscribed to newsletter!"
}
```

**Error Response:**
```json
{
  "success": false,
  "message": "Email already exists",
  "details": ["email: This email is already subscribed"]
}
```

## Features

- ✅ **Email Validation** - Real-time validation using Zod schema
- ✅ **Loading States** - Button shows loading spinner during submission
- ✅ **Error Handling** - Displays server and client-side errors
- ✅ **Success Feedback** - Shows confirmation message on success
- ✅ **Accessibility** - ARIA labels, screen reader support
- ✅ **Responsive** - Works on all screen sizes
- ✅ **Customizable** - Multiple variants and styling options
- ✅ **Form Reset** - Clears form after successful submission
- ✅ **Privacy Note** - Includes privacy assurance (default variant)

## Styling

The component uses Tailwind CSS classes and can be customized with:

1. **className prop** - Add custom classes
2. **Variant selection** - Choose appropriate display style
3. **CSS overrides** - Target component classes in your CSS

All variants are fully responsive and include proper focus states, hover effects, and loading indicators.