import { Metadata } from 'next';
import { NawaWorkshopContent } from './nawa-workshop-content';

export const metadata: Metadata = {
  title: 'Nawa Workshop | Nawa - نَوَاة',
  description: 'Interactive workshops designed to build practical skills and knowledge for personal and professional development.',
  openGraph: {
    title: 'Nawa Workshop | Nawa',
    description: 'Interactive workshops designed to build practical skills and knowledge for personal and professional development.',
    type: 'website',
    locale: 'en_US',
    alternateLocale: 'ar_SA',
  },
  alternates: {
    languages: {
      'en': '/programs/nawa-workshop',
      'ar': '/programs/nawa-workshop',
    },
  },
};

export default function NawaWorkshopPage() {
  return <NawaWorkshopContent />;
}