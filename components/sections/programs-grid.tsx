'use client';

import { useLanguage } from '../language-context';
import { SectionHeading } from '../ui/section-heading';
import { ProgramCard } from '../ui/program-card';
import { PrimaryButton } from '../ui/primary-button';
import { Rocket, Users, Globe, Handshake } from 'lucide-react';

const programsData = [
  {
    id: 'career',
    icon: Rocket,
    gradient: 'from-blue-500 to-blue-600',
    features: ['Career Guidance', 'Skill Development', 'Mentorship Programs'],
    featuresAr: ['التوجيه المهني', 'تطوير المهارات', 'برامج الإرشاد'],
    url: 'nawa-career'
  },
  {
    id: 'conferences',
    icon: Users,
    gradient: 'from-purple-500 to-purple-600',
    features: ['International Speakers', 'Networking Events', 'Workshop Sessions'],
    featuresAr: ['متحدثون دوليون', 'فعاليات التواصل', 'جلسات ورش العمل'],
    url: 'nawa-conferences'
  },
  {
    id: 'mun',
    icon: Globe,
    gradient: 'from-green-500 to-green-600',
    features: ['Model UN Training', 'Debate Skills', 'Global Awareness'],
    featuresAr: ['تدريب نموذج الأمم المتحدة', 'مهارات النقاش', 'الوعي العالمي'],
    url: 'saudi-mun-association'
  }
];

export const ProgramsGrid = () => {
  const { t } = useLanguage();

  const scrollToContact = () => {
    const element = document.querySelector('#contact');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="programs" className="py-20 bg-white w-full">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title={t('programs.title')}
          subtitle={t('programs.subtitle')}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 max-w-6xl mx-auto justify-items-center">
          {programsData.map((program) => (
            <ProgramCard key={program.id} {...program} />
          ))}
        </div>

        <div className="text-center mt-12">
          <PrimaryButton
            onClick={scrollToContact}
            icon={Handshake}
            size="lg"
          >
            {t('programs.sponsorPrograms')}
          </PrimaryButton>
        </div>
      </div>
    </section>
  );
};