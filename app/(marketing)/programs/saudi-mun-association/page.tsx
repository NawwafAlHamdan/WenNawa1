import { Metadata } from 'next';
import { SaudiMunAssociationContent } from './saudi-mun-association-content';

export const metadata: Metadata = {
  title: 'Saudi MUN Association | Nawa - نَوَاة',
  description: 'Model United Nations training program focused on developing diplomatic and debate skills for young leaders.',
  openGraph: {
    title: 'Saudi MUN Association | Nawa',
    description: 'Model United Nations training program focused on developing diplomatic and debate skills for young leaders.',
    type: 'website',
    locale: 'en_US',
    alternateLocale: 'ar_SA',
  },
  alternates: {
    languages: {
      'en': '/programs/saudi-mun-association',
      'ar': '/programs/saudi-mun-association',
    },
  },
};

export default function SaudiMunAssociationPage() {
  return <SaudiMunAssociationContent />;
}