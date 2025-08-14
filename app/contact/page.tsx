'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormDescription,
  FormMessage,
  Input,
  Textarea,
  Select,
} from '../../components/ui/form';
import { Button } from '../../components/ui/button';
import { contactFormSchema, INTEREST_OPTIONS, type ContactFormData } from '../../lib/client-schemas';

interface FormErrors {
  [key: string]: string;
}

interface ApiResponse {
  success: boolean;
  message: string;
  error?: string;
  details?: string[];
}

export default function ContactPage() {
  const [formData, setFormData] = useState<ContactFormData>({
    name: '',
    organization: '',
    email: '',
    phone: '',
    interest: '',
    message: '',
  });
  
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [apiMessage, setApiMessage] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  
  const router = useRouter();

  const validateField = (name: string, value: any) => {
    try {
      // Create a partial schema with just the field we want to validate
      const singleFieldData = { [name]: value };
      contactFormSchema.parse({ ...formData, ...singleFieldData });
      
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    } catch (error: any) {
      if (error.errors?.[0]?.message) {
        setErrors(prev => ({
          ...prev,
          [name]: error.errors[0].message
        }));
      }
    }
  };

  const handleInputChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear API message when user starts typing
    if (apiMessage) {
      setApiMessage(null);
    }
    
    // Validate field if it was previously submitted
    if (submitted) {
      validateField(name, value);
    }
  };

  const validateForm = (): boolean => {
    try {
      contactFormSchema.parse(formData);
      setErrors({});
      return true;
    } catch (error: any) {
      const newErrors: FormErrors = {};
      error.errors?.forEach((err: any) => {
        const path = err.path.join('.');
        newErrors[path] = err.message;
      });
      setErrors(newErrors);
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    
    if (!validateForm()) {
      // Focus first error field
      const firstErrorField = Object.keys(errors)[0];
      if (firstErrorField) {
        const element = document.getElementById(`${firstErrorField}-form-item`);
        element?.focus();
      }
      return;
    }

    setLoading(true);
    setApiMessage(null);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data: ApiResponse = await response.json();

      if (data.success) {
        setApiMessage({ type: 'success', message: data.message });
        // Reset form
        setFormData({
          name: '',
          organization: '',
          email: '',
          phone: '',
          interest: '',
          message: '',
        });
        setSubmitted(false);
        setErrors({});
        
        // Scroll to top to show success message
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        // Handle API validation errors
        if (data.details) {
          const newErrors: FormErrors = {};
          data.details.forEach(detail => {
            const [field, message] = detail.split(': ');
            if (field && message) {
              newErrors[field] = message;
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
      console.error('Contact form error:', error);
      setApiMessage({ 
        type: 'error', 
        message: 'Network error. Please check your connection and try again.' 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Get In Touch
          </h1>
          <p className="text-lg text-gray-600">
            Have a question or want to work together? We'd love to hear from you.
          </p>
        </div>

        {/* API Message */}
        {apiMessage && (
          <div
            className={`mb-6 p-4 rounded-md border ${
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
        <div className="bg-white shadow-lg rounded-lg p-6 sm:p-8">
          <Form onSubmit={handleSubmit}>
            {/* Name Field */}
            <FormField name="name">
              <FormItem>
                <FormLabel required>Full Name</FormLabel>
                <FormControl>
                  <Input
                    type="text"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    error={!!errors.name}
                    autoComplete="name"
                  />
                </FormControl>
                <FormMessage>{errors.name}</FormMessage>
              </FormItem>
            </FormField>

            {/* Email Field */}
            <FormField name="email">
              <FormItem>
                <FormLabel required>Email Address</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    placeholder="Enter your email address"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    error={!!errors.email}
                    autoComplete="email"
                  />
                </FormControl>
                <FormMessage>{errors.email}</FormMessage>
              </FormItem>
            </FormField>

            {/* Organization Field */}
            <FormField name="organization">
              <FormItem>
                <FormLabel>Organization</FormLabel>
                <FormControl>
                  <Input
                    type="text"
                    placeholder="Enter your organization (optional)"
                    value={formData.organization}
                    onChange={(e) => handleInputChange('organization', e.target.value)}
                    error={!!errors.organization}
                    autoComplete="organization"
                  />
                </FormControl>
                <FormDescription>
                  Optional - let us know which organization you're with
                </FormDescription>
                <FormMessage>{errors.organization}</FormMessage>
              </FormItem>
            </FormField>

            {/* Phone Field */}
            <FormField name="phone">
              <FormItem>
                <FormLabel>Phone Number</FormLabel>
                <FormControl>
                  <Input
                    type="tel"
                    placeholder="+1234567890"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    error={!!errors.phone}
                    autoComplete="tel"
                  />
                </FormControl>
                <FormDescription>
                  Optional - include country code (e.g., +1234567890)
                </FormDescription>
                <FormMessage>{errors.phone}</FormMessage>
              </FormItem>
            </FormField>

            {/* Interest Field */}
            <FormField name="interest">
              <FormItem>
                <FormLabel required>Area of Interest</FormLabel>
                <FormControl>
                  <Select
                    value={formData.interest}
                    onChange={(e) => handleInputChange('interest', e.target.value)}
                    error={!!errors.interest}
                  >
                    <option value="">Select an area of interest</option>
                    {INTEREST_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </Select>
                </FormControl>
                <FormMessage>{errors.interest}</FormMessage>
              </FormItem>
            </FormField>

            {/* Message Field */}
            <FormField name="message">
              <FormItem>
                <FormLabel required>Message</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Tell us about your project, question, or how we can help..."
                    value={formData.message}
                    onChange={(e) => handleInputChange('message', e.target.value)}
                    error={!!errors.message}
                    rows={6}
                  />
                </FormControl>
                <FormDescription>
                  Minimum 10 characters. Please provide as much detail as possible.
                </FormDescription>
                <FormMessage>{errors.message}</FormMessage>
              </FormItem>
            </FormField>

            {/* Submit Button */}
            <div className="pt-4">
              <Button
                type="submit"
                className="w-full"
                loading={loading}
                disabled={loading}
                size="lg"
              >
                {loading ? 'Sending Message...' : 'Send Message'}
              </Button>
            </div>

            {/* Footer Note */}
            <div className="mt-4 text-center">
              <p className="text-sm text-gray-500">
                We typically respond within 24 hours during business days.
              </p>
            </div>
          </Form>
        </div>
      </div>
    </div>
  );
}