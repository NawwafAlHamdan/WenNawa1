import { Metadata } from 'next';
import { NawaConferencesContent } from './nawa-conferences-content';

export const metadata: Metadata = {
  title: 'Nawa Conferences | Nawa - نَوَاة',
  description: 'International conferences bringing together global thought leaders, innovators, and young professionals.',
  openGraph: {
    title: 'Nawa Conferences | Nawa',
    description: 'International conferences bringing together global thought leaders, innovators, and young professionals.',
    type: 'website',
    locale: 'en_US',
    alternateLocale: 'ar_SA',
  },
  alternates: {
    languages: {
      'en': '/programs/nawa-conferences',
      'ar': '/programs/nawa-conferences',
    },
  },
};

export default function NawaConferencesPage() {
  return <NawaConferencesContent />;
}