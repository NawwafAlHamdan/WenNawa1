import { Metadata } from 'next';
import { PrivacyPolicyContent } from './privacy-policy-content';

export const metadata: Metadata = {
  title: 'Privacy Policy | Nawa - نَوَاة',
  description: 'Privacy Policy for Nawa - Learn how we protect and use your personal information.',
  openGraph: {
    title: 'Privacy Policy | Nawa',
    description: 'Privacy Policy for Nawa - Learn how we protect and use your personal information.',
    type: 'website',
    locale: 'en_US',
    alternateLocale: 'ar_SA',
  },
  alternates: {
    languages: {
      'en': '/privacy-policy',
      'ar': '/privacy-policy',
    },
  },
};

export default function PrivacyPolicyPage() {
  return <PrivacyPolicyContent />;
}