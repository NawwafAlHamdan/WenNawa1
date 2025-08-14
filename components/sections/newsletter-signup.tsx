'use client';

import { useState } from 'react';
import { useLanguage } from '../language-context';
import { PrimaryButton } from '../ui/primary-button';
import { Mail } from 'lucide-react';

export const NewsletterSignup = () => {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        throw new Error('Failed to subscribe');
      }
      
      alert('You\'ve been subscribed to our newsletter!');
      setEmail('');
    } catch (error) {
      alert('Failed to subscribe. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="py-16 text-white w-full relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary via-blue-800 to-blue-900"></div>
      <div className="absolute inset-0 bg-gradient-to-r from-primary/80 to-blue-600/80"></div>
      
      <div className="relative z-10 w-full px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="font-montserrat font-bold text-3xl md:text-4xl mb-4">
            {t('newsletter.title')}
          </h2>
          <p className="text-xl text-white/90 mb-8">
            {t('newsletter.description')}
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('newsletter.placeholder')}
              className="flex-1 px-4 py-3 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-blue-600"
              required
              disabled={isSubmitting}
            />
            <PrimaryButton
              type="submit"
              variant="accent"
              icon={Mail}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Subscribing...' : t('newsletter.subscribe')}
            </PrimaryButton>
          </form>

          <p className="text-sm text-white/70 mt-4">
            {t('newsletter.privacy')}
          </p>
        </div>
      </div>
    </section>
  );
};