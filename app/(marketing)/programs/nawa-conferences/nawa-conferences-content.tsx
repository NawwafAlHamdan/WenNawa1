'use client';

import { useLanguage } from '@/components/language-context';
import { PrimaryButton } from '@/components/ui/primary-button';
import { ArrowLeft, Globe, Users, Calendar, MapPin, Trophy } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export function NawaConferencesContent() {
  const { language, toggleLanguage } = useLanguage();
  const router = useRouter();

  const navigateToContact = () => {
    router.push('/#contact');
  };

  const content = language === 'ar' ? {
    title: 'مؤتمرات نواة',
    description: 'مؤتمرات دولية تجمع قادة الفكر العالميين والمبتكرين والمحترفين الشباب',
    heroDescription: 'انضم إلينا في رحلة تعليمية ملهمة حيث نجمع أبرز الخبراء والمفكرين من حول العالم.',
    features: [
      {
        icon: Users,
        title: 'متحدثون دوليون',
        description: 'خبراء وقادة فكر من جميع أنحاء العالم'
      },
      {
        icon: Calendar,
        title: 'فعاليات متنوعة',
        description: 'ورش عمل وجلسات نقاش وعروض تقديمية'
      },
      {
        icon: MapPin,
        title: 'مواقع مميزة',
        description: 'أماكن استثنائية في المملكة العربية السعودية'
      },
      {
        icon: Trophy,
        title: 'شهادات معتمدة',
        description: 'شهادات حضور وإنجاز معتمدة'
      }
    ],
    backToHome: 'العودة للرئيسية',
    joinUs: 'انضم إلينا',
    upcomingEvents: 'الفعاليات القادمة'
  } : {
    title: 'Nawa Conferences',
    description: 'International conferences bringing together global thought leaders, innovators, and young professionals',
    heroDescription: 'Join us on an inspiring educational journey where we bring together the world\'s leading experts and thinkers.',
    features: [
      {
        icon: Users,
        title: 'International Speakers',
        description: 'Experts and thought leaders from around the world'
      },
      {
        icon: Calendar,
        title: 'Diverse Events',
        description: 'Workshops, panel discussions, and presentations'
      },
      {
        icon: MapPin,
        title: 'Premium Venues',
        description: 'Exceptional locations across Saudi Arabia'
      },
      {
        icon: Trophy,
        title: 'Certified Attendance',
        description: 'Recognized attendance and achievement certificates'
      }
    ],
    backToHome: 'Back to Home',
    joinUs: 'Join Us',
    upcomingEvents: 'Upcoming Events'
  };

  return (
    <div className="relative">
      {/* Background */}
      <div className="fixed inset-0 bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 -z-10"></div>
      
      {/* Hero Banner */}
      <section className="text-white py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-600/80 to-blue-600/80"></div>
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
            <p className="text-xl max-w-3xl mx-auto mb-8">
              {content.description}
            </p>
            <p className="text-lg text-white/90 max-w-2xl mx-auto">
              {content.heroDescription}
            </p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {content.features.map((feature, index) => (
              <div key={index} className="bg-white/95 backdrop-blur-sm rounded-xl p-6 text-center">
                <div className="w-16 h-16 bg-purple-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <feature.icon className="w-8 h-8 text-purple-600" />
                </div>
                <h3 className={`font-bold text-xl text-gray-800 mb-2 ${language === 'ar' ? 'font-cairo' : 'font-montserrat'}`}>
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Upcoming Events */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white/95 backdrop-blur-sm rounded-xl p-8 text-center">
            <h2 className={`font-bold text-3xl text-primary mb-6 ${language === 'ar' ? 'font-cairo' : 'font-montserrat'}`}>
              {content.upcomingEvents}
            </h2>
            <p className="text-gray-600 mb-8">
              {language === 'ar' 
                ? 'نحن نعمل على تنظيم فعاليات ومؤتمرات مثيرة. ابق على تواصل معنا لمعرفة آخر التحديثات.'
                : 'We are working on organizing exciting events and conferences. Stay connected with us for the latest updates.'
              }
            </p>
            <PrimaryButton
              size="lg"
              onClick={navigateToContact}
            >
              {content.joinUs}
            </PrimaryButton>
          </div>
        </div>
      </section>
    </div>
  );
}