'use client';

import { useLanguage } from '@/components/language-context';
import { PrimaryButton } from '@/components/ui/primary-button';
import { Calendar, Users, Target, TrendingUp, BookOpen, UserCheck, Presentation, Lightbulb, ArrowLeft, Download, Globe } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export function ConsultingTrainingProgramContent() {
  const { language, toggleLanguage } = useLanguage();
  const router = useRouter();

  const navigateToContact = () => {
    router.push('/#contact');
  };

  const content = language === 'ar' ? {
    title: 'برنامج التدريب الاستشاري',
    description: 'برنامج تدريبي مكثف مصمم لتجهيز المحترفين الشباب بمهارات وخبرات استشارية حقيقية.',
    features: [
      {
        icon: BookOpen,
        title: 'دراسات حالة سعودية حقيقية',
        description: 'تطبيق عملي على مشاريع استشارية حقيقية من السوق السعودي'
      },
      {
        icon: UserCheck,
        title: 'بناء السيرة الذاتية ومهارات المقابلات',
        description: 'تطوير السيرة الذاتية وإتقان مهارات المقابلات الشخصية للحصول على الوظائف المرموقة'
      },
      {
        icon: Presentation,
        title: 'مهارات التواصل والعرض والاستراتيجية',
        description: 'إتقان مهارات العرض والتواصل الفعال وتطوير التفكير الاستراتيجي'
      },
      {
        icon: Lightbulb,
        title: 'حل تحدي استشاري مباشر',
        description: 'العمل على مشكلة استشارية حقيقية وتقديم الحلول للعملاء الفعليين'
      }
    ],
    backToHome: 'العودة للرئيسية',
    ourPartners: 'شركاؤنا',
    downloadBrochure: 'تحميل البروشور',
    applyNow: 'اطلب الآن'
  } : {
    title: 'Consulting Training Program',
    description: 'Intensive consulting training program designed to equip young professionals with real-world consulting skills and experience.',
    features: [
      {
        icon: BookOpen,
        title: 'Work on real Saudi case studies',
        description: 'Hands-on experience with actual consulting projects from the Saudi market'
      },
      {
        icon: UserCheck,
        title: 'Build standout resumes and sharpen interview skills',
        description: 'Develop professional resumes and master interview techniques for top-tier positions'
      },
      {
        icon: Presentation,
        title: 'Develop communication, presentation, and strategy skills',
        description: 'Master presentation skills, effective communication, and strategic thinking'
      },
      {
        icon: Lightbulb,
        title: 'Solve a live consulting challenge and pitch your solution',
        description: 'Work on real consulting problems and present solutions to actual clients'
      }
    ],
    backToHome: 'Back to Home',
    ourPartners: 'Our Partners',
    downloadBrochure: 'Download Brochure',
    applyNow: 'Apply Now'
  };

  const partners = [
    { name: 'KPMG', logo: '/images/partners/kpmg.webp', alt: 'KPMG Logo' },
    { name: 'Pure Consulting', logo: '/images/partners/pure.webp', alt: 'Pure Consulting Logo' },
    { name: 'Destination', logo: '/images/partners/destination.webp', alt: 'Destination Logo' },
    { name: 'Kafaa', logo: '/images/partners/kafaa.webp', alt: 'Kafaa Logo' },
    { name: 'Streams', logo: '/images/partners/streams.webp', alt: 'Streams Logo' },
    { name: 'Boost', logo: '/images/partners/boost.webp', alt: 'Boost Logo' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-primary via-blue-800 to-blue-900 relative">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="max-w-6xl mx-auto relative z-10">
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
          <div className="text-center mb-16">
            <h1 className="font-montserrat font-bold text-4xl md:text-6xl text-white mb-6">
              {content.title}
            </h1>
            <p className="text-xl text-white/90 max-w-3xl mx-auto mb-8">
              {content.description}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <PrimaryButton
                variant="accent"
                icon={Download}
                size="lg"
              >
                {content.downloadBrochure}
              </PrimaryButton>
              <PrimaryButton
                variant="white"
                size="lg"
                onClick={navigateToContact}
              >
                {content.applyNow}
              </PrimaryButton>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8">
            {content.features.map((feature, index) => (
              <div key={index} className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <feature.icon className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className={`font-bold text-xl text-gray-800 mb-2 ${language === 'ar' ? 'font-cairo' : 'font-montserrat'}`}>
                      {feature.title}
                    </h3>
                    <p className="text-gray-600 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Partners Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-6xl mx-auto text-center">
          <h2 className={`font-bold text-3xl text-primary mb-12 ${language === 'ar' ? 'font-cairo' : 'font-montserrat'}`}>
            {content.ourPartners}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8">
            {partners.map((partner, index) => (
              <div key={index} className="flex items-center justify-center">
                <img
                  src={partner.logo}
                  alt={partner.alt}
                  className="max-h-16 w-auto grayscale hover:grayscale-0 transition-all duration-300"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-primary to-blue-600">
        <div className="max-w-4xl mx-auto text-center text-white">
          <h2 className={`font-bold text-3xl mb-4 ${language === 'ar' ? 'font-cairo' : 'font-montserrat'}`}>
            {language === 'ar' ? 'هل أنت مستعد لبدء رحلتك الاستشارية؟' : 'Ready to Start Your Consulting Journey?'}
          </h2>
          <p className="text-xl mb-8">
            {language === 'ar' 
              ? 'انضم إلى برنامج التدريب الاستشاري واكتسب المهارات التي تحتاجها للنجاح في عالم الاستشارات.'
              : 'Join our Consulting Training Program and gain the skills you need to succeed in the consulting world.'
            }
          </p>
          <PrimaryButton
            variant="accent"
            size="lg"
            onClick={navigateToContact}
          >
            {content.applyNow}
          </PrimaryButton>
        </div>
      </section>
    </div>
  );
}