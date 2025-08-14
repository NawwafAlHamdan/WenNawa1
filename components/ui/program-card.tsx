'use client';

import { useLanguage } from '../language-context';
import { Check, ArrowRight, LucideIcon } from 'lucide-react';
import Link from 'next/link';

interface ProgramCardProps {
  id: string;
  icon: LucideIcon;
  gradient: string;
  features: string[];
  featuresAr?: string[];
  url: string;
}

export const ProgramCard = ({ 
  id, 
  icon: IconComponent, 
  gradient, 
  features, 
  featuresAr,
  url 
}: ProgramCardProps) => {
  const { t, language } = useLanguage();

  return (
    <div className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100 flex flex-col h-full w-full max-w-sm">
      <div className="p-4 sm:p-6 lg:p-8 flex flex-col flex-grow">
        <div className="flex justify-center mb-6">
          <div className={`w-16 h-16 bg-gradient-to-br ${gradient} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
            <IconComponent className="w-8 h-8 text-white" />
          </div>
        </div>
        <h3 className="font-montserrat font-bold text-lg sm:text-xl lg:text-2xl text-primary mb-4 text-center">
          {t(`programs.${id}.title`)}
        </h3>
        <p className={`text-gray-600 mb-6 leading-relaxed ${language === 'ar' ? 'text-right' : 'text-left'}`}>
          {t(`programs.${id}.description`)}
        </p>
        <ul className="space-y-2 mb-8 text-sm text-gray-600 flex-grow">
          {(language === 'ar' && featuresAr ? featuresAr : features).map((feature, index) => (
            <li key={index} className={`flex items-start ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
              <Check className={`w-4 h-4 text-accent flex-shrink-0 mt-0.5 ${language === 'ar' ? 'ml-2' : 'mr-2'}`} />
              <span className={language === 'ar' ? 'arabic-numbers text-right' : ''}>{feature}</span>
            </li>
          ))}
        </ul>
        <Link 
          href={`/programs/${url}`}
          className="inline-flex items-center text-primary font-semibold hover:text-blue-700 transition-colors group focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 mt-auto"
        >
          {t('programs.learnMore')}
          <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
    </div>
  );
};