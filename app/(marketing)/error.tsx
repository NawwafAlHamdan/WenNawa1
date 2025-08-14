'use client';

import { PrimaryButton } from '@/components/ui/primary-button';
import { RefreshCw, Home } from 'lucide-react';
import Link from 'next/link';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <div className="text-center px-4">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Something went wrong!</h2>
          <p className="text-gray-600 mb-8 max-w-md mx-auto">
            We're sorry, but something unexpected happened. Please try again or return to the home page.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <PrimaryButton
            icon={RefreshCw}
            size="lg"
            onClick={reset}
          >
            Try Again
          </PrimaryButton>
          <Link href="/">
            <PrimaryButton
              variant="accent"
              icon={Home}
              size="lg"
            >
              Go Home
            </PrimaryButton>
          </Link>
        </div>
      </div>
    </div>
  );
}