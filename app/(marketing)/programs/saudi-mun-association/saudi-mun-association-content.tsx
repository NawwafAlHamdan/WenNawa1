'use client';

import { useLanguage } from '@/components/language-context';
import { PrimaryButton } from '@/components/ui/primary-button';
import { ArrowLeft, Globe, MessageSquare, Users, Award, BookOpen } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export function SaudiMunAssociationContent() {
  const { language, toggleLanguage } = useLanguage();
  const router = useRouter();

  const navigateToContact = () => {
    router.push('/#contact');
  };

  const content = language === 'ar' ? {
    title: 'جمعية نموذج الأمم المتحدة السعودية',
    description: 'برنامج تدريبي لنموذج الأمم المتحدة يركز على تطوير المهارات الدبلوماسية والنقاش للقادة الشباب',
    heroDescription: 'طور مهاراتك في الدبلوماسية والتفاوض والخطابة من خلال محاكاة جلسات الأمم المتحدة.',
    features: [
      {
        icon: MessageSquare,
        title: 'مهارات النقاش',
        description: 'تطوير قدرات النقاش والحوار البناء'
      },
      {
        icon: Users,
        title: 'العمل الجماعي',
        description: 'تعلم العمل في فرق دولية متنوعة'
      },
      {
        icon: Award,
        title: 'التنافس الدولي',
        description: 'المشاركة في مؤتمرات نموذج الأمم المتحدة'
      },
      {
        icon: BookOpen,
        title: 'المعرفة الدولية',
        description: 'فهم القضايا العالمية والسياسة الدولية'
      }
    ],
    backToHome: 'العودة للرئيسية',
    joinProgram: 'انضم للبرنامج',
    aboutProgram: 'عن البرنامج'
  } : {
    title: 'Saudi MUN Association',
    description: 'Model United Nations training program focused on developing diplomatic and debate skills for young leaders',
    heroDescription: 'Develop your skills in diplomacy, negotiation, and public speaking through simulated United Nations sessions.',
    features: [
      {
        icon: MessageSquare,
        title: 'Debate Skills',
        description: 'Develop debate and constructive dialogue abilities'
      },
      {
        icon: Users,
        title: 'Teamwork',
        description: 'Learn to work in diverse international teams'
      },
      {
        icon: Award,
        title: 'International Competition',
        description: 'Participate in Model UN conferences'
      },
      {
        icon: BookOpen,
        title: 'Global Knowledge',
        description: 'Understand global issues and international politics'
      }
    ],
    backToHome: 'Back to Home',
    joinProgram: 'Join Program',
    aboutProgram: 'About the Program'
  };

  return (
    <div className="relative">
      {/* Background */}
      <div className="fixed inset-0 bg-gradient-to-br from-green-900 via-teal-900 to-blue-900 -z-10"></div>
      
      {/* Hero Banner */}
      <section className="text-white py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-green-600/80 to-teal-600/80"></div>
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
                <div className="w-16 h-16 bg-green-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <feature.icon className="w-8 h-8 text-green-600" />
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

      {/* About Program */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white/95 backdrop-blur-sm rounded-xl p-8">
            <h2 className={`font-bold text-3xl text-primary mb-6 text-center ${language === 'ar' ? 'font-cairo' : 'font-montserrat'}`}>
              {content.aboutProgram}
            </h2>
            <div className="space-y-6 text-gray-700">
              <p>
                {language === 'ar' 
                  ? 'جمعية نموذج الأمم المتحدة السعودية هي برنامج تعليمي يهدف إلى تطوير مهارات الشباب في الدبلوماسية والتفاوض والخطابة العامة.'
                  : 'The Saudi MUN Association is an educational program aimed at developing young people\'s skills in diplomacy, negotiation, and public speaking.'
                }
              </p>
              <p>
                {language === 'ar' 
                  ? 'من خلال محاكاة جلسات الأمم المتحدة الحقيقية، يتعلم المشاركون كيفية التعامل مع القضايا العالمية المعقدة والعمل مع زملائهم من خلفيات ثقافية متنوعة.'
                  : 'Through simulating real United Nations sessions, participants learn how to deal with complex global issues and work with peers from diverse cultural backgrounds.'
                }
              </p>
              <div className="text-center pt-6">
                <PrimaryButton
                  size="lg"
                  onClick={navigateToContact}
                >
                  {content.joinProgram}
                </PrimaryButton>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}