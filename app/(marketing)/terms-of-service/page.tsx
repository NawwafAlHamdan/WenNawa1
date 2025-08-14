import { Metadata } from 'next';
import { TermsOfServiceContent } from './terms-of-service-content';

export const metadata: Metadata = {
  title: 'Terms of Service | Nawa - نَوَاة',
  description: 'Terms of Service for Nawa - Read our terms and conditions for using our services.',
  openGraph: {
    title: 'Terms of Service | Nawa',
    description: 'Terms of Service for Nawa - Read our terms and conditions for using our services.',
    type: 'website',
    locale: 'en_US',
    alternateLocale: 'ar_SA',
  },
  alternates: {
    languages: {
      'en': '/terms-of-service',
      'ar': '/terms-of-service',
    },
  },
};

export default function TermsOfServicePage() {
  return <TermsOfServiceContent />;
}