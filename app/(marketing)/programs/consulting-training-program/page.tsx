import { Metadata } from 'next';
import { ConsultingTrainingProgramContent } from './consulting-training-program-content';

export const metadata: Metadata = {
  title: 'Consulting Training Program | Nawa - نَوَاة',
  description: 'Intensive consulting training program designed to equip young professionals with real-world consulting skills and experience.',
  openGraph: {
    title: 'Consulting Training Program | Nawa',
    description: 'Intensive consulting training program designed to equip young professionals with real-world consulting skills and experience.',
    type: 'website',
    locale: 'en_US',
    alternateLocale: 'ar_SA',
  },
  alternates: {
    languages: {
      'en': '/programs/consulting-training-program',
      'ar': '/programs/consulting-training-program',
    },
  },
};

export default function ConsultingTrainingProgramPage() {
  return <ConsultingTrainingProgramContent />;
}