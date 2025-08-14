'use client';

import { PrimaryButton } from '@/components/ui/primary-button';
import { Home, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary via-blue-800 to-blue-900 flex items-center justify-center">
      <div className="text-center text-white px-4">
        <div className="mb-8">
          <h1 className="text-9xl font-bold text-white/20 mb-4">404</h1>
          <h2 className="text-4xl font-bold mb-4">Page Not Found</h2>
          <p className="text-xl text-white/80 mb-8 max-w-md mx-auto">
            Sorry, we couldn't find the page you're looking for. It might have been moved or doesn't exist.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/">
            <PrimaryButton
              variant="white"
              icon={Home}
              size="lg"
            >
              Go Home
            </PrimaryButton>
          </Link>
          <PrimaryButton
            variant="accent"
            icon={ArrowLeft}
            size="lg"
            onClick={() => window.history.back()}
          >
            Go Back
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}