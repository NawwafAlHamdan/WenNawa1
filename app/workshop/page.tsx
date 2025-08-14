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
  Select,
} from '../../components/ui/form';
import { Button } from '../../components/ui/button';
import { workshopFormSchema, PAYMENT_OPTIONS, BUNDLE_OPTIONS, type WorkshopFormData } from '../../lib/client-schemas';

interface FormErrors {
  [key: string]: string;
}

interface ApiResponse {
  success: boolean;
  message: string;
  error?: string;
  details?: string[];
}

export default function WorkshopPage() {
  const [formData, setFormData] = useState<WorkshopFormData>({
    name: '',
    email: '',
    phone: '',
    payment: 'venue' as const,
    bundle: '199' as const,
    friend1Name: '',
    friend1Email: '',
    friend1Phone: '',
    friend2Name: '',
    friend2Email: '',
    friend2Phone: '',
  });
  
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [apiMessage, setApiMessage] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [showFriend1, setShowFriend1] = useState(false);
  const [showFriend2, setShowFriend2] = useState(false);
  
  const router = useRouter();

  const validateField = (name: string, value: any) => {
    try {
      // Create a partial schema with just the field we want to validate
      const singleFieldData = { [name]: value };
      workshopFormSchema.parse({ ...formData, ...singleFieldData });
      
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
    
    // Auto-show friend sections when user starts typing
    if (name.startsWith('friend1') && value.trim() && !showFriend1) {
      setShowFriend1(true);
    }
    if (name.startsWith('friend2') && value.trim() && !showFriend2) {
      setShowFriend2(true);
    }
    
    // Validate field if it was previously submitted
    if (submitted) {
      validateField(name, value);
    }
  };

  const validateForm = (): boolean => {
    try {
      workshopFormSchema.parse(formData);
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

  const clearFriendData = (friendNumber: 1 | 2) => {
    if (friendNumber === 1) {
      setFormData(prev => ({
        ...prev,
        friend1Name: '',
        friend1Email: '',
        friend1Phone: '',
      }));
      setShowFriend1(false);
      // Clear any errors for friend1 fields
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors.friend1Name;
        delete newErrors.friend1Email;
        delete newErrors.friend1Phone;
        return newErrors;
      });
    } else {
      setFormData(prev => ({
        ...prev,
        friend2Name: '',
        friend2Email: '',
        friend2Phone: '',
      }));
      setShowFriend2(false);
      // Clear any errors for friend2 fields
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors.friend2Name;
        delete newErrors.friend2Email;
        delete newErrors.friend2Phone;
        return newErrors;
      });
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
      // Clean up empty friend data before sending
      const cleanedData = {
        ...formData,
        friend1Name: formData.friend1Name?.trim() || undefined,
        friend1Email: formData.friend1Email?.trim() || undefined,
        friend1Phone: formData.friend1Phone?.trim() || undefined,
        friend2Name: formData.friend2Name?.trim() || undefined,
        friend2Email: formData.friend2Email?.trim() || undefined,
        friend2Phone: formData.friend2Phone?.trim() || undefined,
      };

      const response = await fetch('/api/workshop', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(cleanedData),
      });

      const data: ApiResponse = await response.json();

      if (data.success) {
        setApiMessage({ type: 'success', message: data.message });
        // Reset form
        setFormData({
          name: '',
          email: '',
          phone: '',
          payment: 'venue' as const,
          bundle: '199' as const,
          friend1Name: '',
          friend1Email: '',
          friend1Phone: '',
          friend2Name: '',
          friend2Email: '',
          friend2Phone: '',
        });
        setSubmitted(false);
        setErrors({});
        setShowFriend1(false);
        setShowFriend2(false);
        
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
      console.error('Workshop form error:', error);
      setApiMessage({ 
        type: 'error', 
        message: 'Network error. Please check your connection and try again.' 
      });
    } finally {
      setLoading(false);
    }
  };

  const getBundlePrice = (bundle: string) => {
    return bundle === '199' ? '$199' : '$89';
  };

  const getTotalPrice = () => {
    const basePrice = formData.bundle === '199' ? 199 : 89;
    let friendCount = 0;
    
    if (formData.friend1Name?.trim() && formData.friend1Email?.trim()) friendCount++;
    if (formData.friend2Name?.trim() && formData.friend2Email?.trim()) friendCount++;
    
    const total = basePrice + (basePrice * friendCount);
    return total;
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Workshop Registration
          </h1>
          <p className="text-lg text-gray-600 mb-4">
            Join our comprehensive training workshop and bring up to 2 friends!
          </p>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
            <p><strong>Workshop Details:</strong></p>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li>Basic Bundle ($89): Core workshop content</li>
              <li>Premium Bundle ($199): Core content + bonus materials + 1-on-1 session</li>
              <li>Bring friends and they pay the same price as your bundle!</li>
            </ul>
          </div>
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
            <div className="space-y-8">
              {/* Personal Information Section */}
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  Your Information
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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

                  {/* Phone Field */}
                  <FormField name="phone">
                    <FormItem>
                      <FormLabel required>Phone Number</FormLabel>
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
                        Include country code (e.g., +1234567890)
                      </FormDescription>
                      <FormMessage>{errors.phone}</FormMessage>
                    </FormItem>
                  </FormField>
                </div>
              </div>

              {/* Workshop Options Section */}
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  Workshop Options
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Payment Method */}
                  <FormField name="payment">
                    <FormItem>
                      <FormLabel required>Attendance Method</FormLabel>
                      <FormControl>
                        <Select
                          value={formData.payment}
                          onChange={(e) => handleInputChange('payment', e.target.value)}
                          error={!!errors.payment}
                        >
                          {PAYMENT_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </Select>
                      </FormControl>
                      <FormMessage>{errors.payment}</FormMessage>
                    </FormItem>
                  </FormField>

                  {/* Bundle Selection */}
                  <FormField name="bundle">
                    <FormItem>
                      <FormLabel required>Bundle Selection</FormLabel>
                      <FormControl>
                        <Select
                          value={formData.bundle}
                          onChange={(e) => handleInputChange('bundle', e.target.value)}
                          error={!!errors.bundle}
                        >
                          {BUNDLE_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </Select>
                      </FormControl>
                      <FormMessage>{errors.bundle}</FormMessage>
                    </FormItem>
                  </FormField>
                </div>
              </div>

              {/* Friends Section */}
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold text-gray-900">
                    Invite Friends (Optional)
                  </h2>
                  <div className="text-sm text-gray-600">
                    Current Total: <span className="font-semibold text-green-600">${getTotalPrice()}</span>
                  </div>
                </div>
                <p className="text-sm text-gray-600 mb-6">
                  Bring up to 2 friends! They'll pay the same price as your selected bundle.
                </p>

                {/* Add Friend 1 Button or Friend 1 Form */}
                {!showFriend1 ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowFriend1(true)}
                    className="mb-4"
                  >
                    + Add Friend 1
                  </Button>
                ) : (
                  <div className="border border-gray-200 rounded-lg p-4 mb-6">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-medium text-gray-900">Friend 1 Information</h3>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => clearFriendData(1)}
                        className="text-red-600 hover:text-red-800"
                      >
                        Remove
                      </Button>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <FormField name="friend1Name">
                        <FormItem>
                          <FormLabel>Name</FormLabel>
                          <FormControl>
                            <Input
                              type="text"
                              placeholder="Friend's name"
                              value={formData.friend1Name}
                              onChange={(e) => handleInputChange('friend1Name', e.target.value)}
                              error={!!errors.friend1Name}
                            />
                          </FormControl>
                          <FormMessage>{errors.friend1Name}</FormMessage>
                        </FormItem>
                      </FormField>

                      <FormField name="friend1Email">
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <Input
                              type="email"
                              placeholder="Friend's email"
                              value={formData.friend1Email}
                              onChange={(e) => handleInputChange('friend1Email', e.target.value)}
                              error={!!errors.friend1Email}
                            />
                          </FormControl>
                          <FormMessage>{errors.friend1Email}</FormMessage>
                        </FormItem>
                      </FormField>

                      <FormField name="friend1Phone">
                        <FormItem>
                          <FormLabel>Phone</FormLabel>
                          <FormControl>
                            <Input
                              type="tel"
                              placeholder="+1234567890"
                              value={formData.friend1Phone}
                              onChange={(e) => handleInputChange('friend1Phone', e.target.value)}
                              error={!!errors.friend1Phone}
                            />
                          </FormControl>
                          <FormMessage>{errors.friend1Phone}</FormMessage>
                        </FormItem>
                      </FormField>
                    </div>
                  </div>
                )}

                {/* Add Friend 2 Button or Friend 2 Form */}
                {!showFriend2 ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowFriend2(true)}
                    disabled={!showFriend1}
                    className="mb-4"
                  >
                    + Add Friend 2
                  </Button>
                ) : (
                  <div className="border border-gray-200 rounded-lg p-4 mb-6">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-medium text-gray-900">Friend 2 Information</h3>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => clearFriendData(2)}
                        className="text-red-600 hover:text-red-800"
                      >
                        Remove
                      </Button>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <FormField name="friend2Name">
                        <FormItem>
                          <FormLabel>Name</FormLabel>
                          <FormControl>
                            <Input
                              type="text"
                              placeholder="Friend's name"
                              value={formData.friend2Name}
                              onChange={(e) => handleInputChange('friend2Name', e.target.value)}
                              error={!!errors.friend2Name}
                            />
                          </FormControl>
                          <FormMessage>{errors.friend2Name}</FormMessage>
                        </FormItem>
                      </FormField>

                      <FormField name="friend2Email">
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <Input
                              type="email"
                              placeholder="Friend's email"
                              value={formData.friend2Email}
                              onChange={(e) => handleInputChange('friend2Email', e.target.value)}
                              error={!!errors.friend2Email}
                            />
                          </FormControl>
                          <FormMessage>{errors.friend2Email}</FormMessage>
                        </FormItem>
                      </FormField>

                      <FormField name="friend2Phone">
                        <FormItem>
                          <FormLabel>Phone</FormLabel>
                          <FormControl>
                            <Input
                              type="tel"
                              placeholder="+1234567890"
                              value={formData.friend2Phone}
                              onChange={(e) => handleInputChange('friend2Phone', e.target.value)}
                              error={!!errors.friend2Phone}
                            />
                          </FormControl>
                          <FormMessage>{errors.friend2Phone}</FormMessage>
                        </FormItem>
                      </FormField>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Total and Submit */}
            <div className="pt-8 border-t border-gray-200">
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <div className="flex justify-between items-center text-lg font-semibold">
                  <span>Total Amount:</span>
                  <span className="text-green-600">${getTotalPrice()}</span>
                </div>
                <p className="text-sm text-gray-600 mt-2">
                  {getBundlePrice(formData.bundle)} × {1 + (formData.friend1Name?.trim() ? 1 : 0) + (formData.friend2Name?.trim() ? 1 : 0)} attendee(s)
                </p>
              </div>

              <Button
                type="submit"
                className="w-full"
                loading={loading}
                disabled={loading}
                size="lg"
              >
                {loading ? 'Processing Registration...' : `Register Now - $${getTotalPrice()}`}
              </Button>

              <div className="mt-4 text-center">
                <p className="text-sm text-gray-500">
                  You'll receive a confirmation email with payment instructions.
                </p>
              </div>
            </div>
          </Form>
        </div>
      </div>
    </div>
  );
}