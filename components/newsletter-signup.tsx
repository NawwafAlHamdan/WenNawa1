'use client';

import { useState } from 'react';
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
  Input,
} from './ui/form';
import { Button } from './ui/button';
import { newsletterFormSchema, type NewsletterFormData } from '../lib/client-schemas';

interface NewsletterSignupProps {
  variant?: 'default' | 'compact' | 'inline';
  className?: string;
  placeholder?: string;
  buttonText?: string;
  title?: string;
  description?: string;
  showLabels?: boolean;
}

interface ApiResponse {
  success: boolean;
  message: string;
  error?: string;
  details?: string[];
}

export function NewsletterSignup({
  variant = 'default',
  className = '',
  placeholder = 'Enter your email address',
  buttonText = 'Subscribe',
  title,
  description,
  showLabels = true,
}: NewsletterSignupProps) {
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<{ email?: string }>({});
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [apiMessage, setApiMessage] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const validateField = (value: string) => {
    try {
      newsletterFormSchema.parse({ email: value });
      setErrors({});
    } catch (error: any) {
      if (error.errors?.[0]?.message) {
        setErrors({ email: error.errors[0].message });
      }
    }
  };

  const handleEmailChange = (value: string) => {
    setEmail(value);
    
    // Clear API message when user starts typing
    if (apiMessage) {
      setApiMessage(null);
    }
    
    // Validate field if it was previously submitted
    if (submitted) {
      validateField(value);
    }
  };

  const validateForm = (): boolean => {
    try {
      newsletterFormSchema.parse({ email });
      setErrors({});
      return true;
    } catch (error: any) {
      if (error.errors?.[0]?.message) {
        setErrors({ email: error.errors[0].message });
      }
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setApiMessage(null);

    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data: ApiResponse = await response.json();

      if (data.success) {
        setApiMessage({ type: 'success', message: data.message });
        // Reset form
        setEmail('');
        setSubmitted(false);
        setErrors({});
      } else {
        // Handle API validation errors
        if (data.details) {
          const newErrors: { email?: string } = {};
          data.details.forEach(detail => {
            const [field, message] = detail.split(': ');
            if (field === 'email' && message) {
              newErrors.email = message;
            }
          });
          setErrors(newErrors);
        }
        setApiMessage({ 
          type: 'error', 
          message: data.message || data.error || 'Something went wrong. Please try again.' 
        });
      }
    } catch (error) {
      console.error('Newsletter signup error:', error);
      setApiMessage({ 
        type: 'error', 
        message: 'Network error. Please check your connection and try again.' 
      });
    } finally {
      setLoading(false);
    }
  };

  // Variant-specific styling
  const getVariantClasses = () => {
    switch (variant) {
      case 'compact':
        return 'bg-white rounded-lg shadow-sm border p-4';
      case 'inline':
        return 'flex flex-col sm:flex-row gap-3 items-start sm:items-end';
      default:
        return 'bg-white rounded-lg shadow-lg p-6 border';
    }
  };

  const getFormClasses = () => {
    switch (variant) {
      case 'inline':
        return 'flex-1';
      default:
        return 'space-y-4';
    }
  };

  const getButtonClasses = () => {
    switch (variant) {
      case 'inline':
        return 'sm:w-auto whitespace-nowrap';
      default:
        return 'w-full';
    }
  };

  return (
    <div className={`${getVariantClasses()} ${className}`}>
      {/* Header (only for default and compact variants) */}
      {variant !== 'inline' && (title || description) && (
        <div className={variant === 'compact' ? 'mb-3' : 'mb-4'}>
          {title && (
            <h3 className={`font-semibold text-gray-900 ${variant === 'compact' ? 'text-lg' : 'text-xl'}`}>
              {title}
            </h3>
          )}
          {description && (
            <p className={`text-gray-600 ${variant === 'compact' ? 'text-sm mt-1' : 'mt-2'}`}>
              {description}
            </p>
          )}
        </div>
      )}

      {/* API Message */}
      {apiMessage && (
        <div
          className={`mb-4 p-3 rounded-md border text-sm ${
            apiMessage.type === 'success' 
              ? 'bg-green-50 border-green-200 text-green-800' 
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
          role="alert"
          aria-live="polite"
        >
          <p className="font-medium">
            {apiMessage.type === 'success' ? '✓' : '✗'} {apiMessage.message}
          </p>
        </div>
      )}

      {/* Form */}
      <Form onSubmit={handleSubmit} className={getFormClasses()}>
        <FormField name="email">
          <FormItem>
            {showLabels && variant !== 'inline' && (
              <FormLabel required>Email Address</FormLabel>
            )}
            <div className={variant === 'inline' ? 'flex flex-col sm:flex-row gap-3' : ''}>
              <FormControl className={variant === 'inline' ? 'flex-1' : ''}>
                <Input
                  type="email"
                  placeholder={placeholder}
                  value={email}
                  onChange={(e) => handleEmailChange(e.target.value)}
                  error={!!errors.email}
                  autoComplete="email"
                  className={variant === 'compact' ? 'text-sm' : ''}
                />
              </FormControl>
              <Button
                type="submit"
                loading={loading}
                disabled={loading}
                className={getButtonClasses()}
                size={variant === 'compact' ? 'sm' : 'default'}
              >
                {loading ? 'Subscribing...' : buttonText}
              </Button>
            </div>
            <FormMessage>{errors.email}</FormMessage>
          </FormItem>
        </FormField>
      </Form>

      {/* Privacy note for default variant */}
      {variant === 'default' && (
        <p className="text-xs text-gray-500 mt-3">
          We'll never share your email address. Unsubscribe at any time.
        </p>
      )}
    </div>
  );
}