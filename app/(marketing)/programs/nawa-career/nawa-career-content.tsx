'use client';

import { useLanguage } from '@/components/language-context';
import { PrimaryButton } from '@/components/ui/primary-button';
import { ArrowLeft, Calendar, Users, Target, BookOpen, Globe, Heart, Clock } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export function NawaCareerContent() {
  const { language, toggleLanguage } = useLanguage();
  const router = useRouter();

  const navigateToContact = () => {
    router.push('/#contact');
  };

  const content = language === 'ar' ? {
    title: 'نواة المهني',
    description: 'برنامج التطوير المهني والتوجيه الوظيفي للمحترفين الشباب',
    heroTitle: 'برنامج نواة المهني',
    heroDescription: 'برنامج شامل للتطوير المهني يساعد الشباب على بناء مسيرتهم المهنية وتطوير مهاراتهم القيادية.',
    currentPrograms: 'البرامج الحالية',
    workshop: {
      title: 'ورشة التطوير المهني',
      description: 'ورشة عمل متخصصة في تطوير المهارات المهنية والقيادية للشباب.',
      duration: 'المدة: 3 أيام',
      participants: 'المشاركون: 25 شخص',
      target: 'الهدف: تطوير المهارات المهنية'
    },
    backToHome: 'العودة إلى الرئيسية',
    getInvolved: 'شارك معنا',
    learnMore: 'اعرف المزيد'
  } : {
    title: 'Nawa Career',
    description: 'Professional development and career guidance program for young professionals',
    heroTitle: 'Nawa Career Program',
    heroDescription: 'A comprehensive professional development program that helps young people build their careers and develop leadership skills.',
    currentPrograms: 'Current Programs',
    workshop: {
      title: 'Professional Development Workshop',
      description: 'A specialized workshop focused on developing professional and leadership skills for young people.',
      duration: 'Duration: 3 days',
      participants: 'Participants: 25 people',
      target: 'Target: Professional skills development'
    },
    backToHome: 'Back to Home',
    getInvolved: 'Get Involved',
    learnMore: 'Learn More'
  };

  return (
    <div className="relative">
      {/* Background */}
      <div className="fixed inset-0 bg-gradient-to-br from-primary via-blue-800 to-blue-900 -z-10"></div>
      
      {/* Hero Banner */}
      <section className="text-white py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/80 to-blue-600/80"></div>
        <div className="relative z-10 max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Back to Home Button and Language Toggle */}
          <div className="mb-8 flex justify-between items-center">
            <Link href="/">
              <PrimaryButton
                variant="white"
                icon={ArrowLeft}
                size="sm"
              >
                {content.backToHome}
              </PrimaryButton>
            </Link>
            <PrimaryButton
              variant="white"
              icon={Globe}
              size="sm"
              onClick={toggleLanguage}
            >
              {language === 'ar' ? 'EN' : 'العربية'}
            </PrimaryButton>
          </div>
          <div className="text-center">
            <h1 className="font-montserrat font-bold text-4xl md:text-5xl mb-6">
              {content.title}
            </h1>
            <p className="text-xl max-w-3xl mx-auto">
              {content.description}
            </p>
          </div>
        </div>
      </section>

      {/* Program Overview */}
      <section className="py-16">
        <div className={`max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 ${language === 'ar' ? 'text-right' : 'text-left'}`}>
          <div className="mb-8 bg-white/95 backdrop-blur-sm rounded-xl p-8">
            <h2 className={`font-bold text-3xl text-primary mb-6 ${language === 'ar' ? 'font-cairo' : 'font-montserrat'}`}>
              {content.heroTitle}
            </h2>
            <p className="text-lg text-gray-700 leading-relaxed">
              {content.heroDescription}
            </p>
          </div>

          {/* Current Programs */}
          <div className="mb-8">
            <h3 className={`font-bold text-2xl text-white mb-6 ${language === 'ar' ? 'font-cairo text-center' : 'font-montserrat text-center'}`}>
              {content.currentPrograms}
            </h3>
            
            {/* Workshop Card */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
              <div className="flex items-start gap-6">
                <div className="w-16 h-16 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Heart className="w-8 h-8 text-green-600" />
                </div>
                <div className="flex-1">
                  <h4 className={`font-bold text-xl text-gray-800 mb-3 ${language === 'ar' ? 'font-cairo' : 'font-montserrat'}`}>
                    {content.workshop.title}
                  </h4>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    {content.workshop.description}
                  </p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="flex items-center gap-2">
                      <Clock className="w-5 h-5 text-primary" />
                      <span className="text-sm text-gray-600">{content.workshop.duration}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="w-5 h-5 text-primary" />
                      <span className="text-sm text-gray-600">{content.workshop.participants}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Target className="w-5 h-5 text-primary" />
                      <span className="text-sm text-gray-600">{content.workshop.target}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Call to Action */}
          <div className="text-center">
            <div className="bg-white/95 backdrop-blur-sm rounded-xl p-8">
              <h3 className={`font-bold text-2xl text-primary mb-4 ${language === 'ar' ? 'font-cairo' : 'font-montserrat'}`}>
                {content.getInvolved}
              </h3>
              <p className="text-gray-600 mb-6">
                {language === 'ar' 
                  ? 'هل أنت مهتم بالانضمام إلى برنامج نواة المهني؟ تواصل معنا لمعرفة المزيد حول الفرص المتاحة.'
                  : 'Interested in joining the Nawa Career program? Contact us to learn more about available opportunities.'
                }
              </p>
              <PrimaryButton
                size="lg"
                onClick={navigateToContact}
              >
                {content.learnMore}
              </PrimaryButton>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}