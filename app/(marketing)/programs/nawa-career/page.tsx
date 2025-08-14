import { Metadata } from 'next';
import { NawaCareerContent } from './nawa-career-content';

export const metadata: Metadata = {
  title: 'Nawa Career Program | Nawa - نَوَاة',
  description: 'Professional development and career guidance program for young professionals seeking to advance their careers.',
  openGraph: {
    title: 'Nawa Career Program | Nawa',
    description: 'Professional development and career guidance program for young professionals seeking to advance their careers.',
    type: 'website',
    locale: 'en_US',
    alternateLocale: 'ar_SA',
  },
  alternates: {
    languages: {
      'en': '/programs/nawa-career',
      'ar': '/programs/nawa-career',
    },
  },
};

export default function NawaCareerPage() {
  return <NawaCareerContent />;
}