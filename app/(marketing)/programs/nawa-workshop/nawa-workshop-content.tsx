'use client';

import { useLanguage } from '@/components/language-context';
import { PrimaryButton } from '@/components/ui/primary-button';
import { ArrowLeft, Globe, Lightbulb, Users, Clock, Target } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export function NawaWorkshopContent() {
  const { language, toggleLanguage } = useLanguage();
  const router = useRouter();

  const navigateToContact = () => {
    router.push('/#contact');
  };

  const content = language === 'ar' ? {
    title: 'ورش نواة',
    description: 'ورش عمل تفاعلية مصممة لبناء المهارات العملية والمعرفة للتطوير الشخصي والمهني',
    heroDescription: 'ورش عمل متخصصة تركز على التطبيق العملي والتعلم التفاعلي.',
    features: [
      {
        icon: Lightbulb,
        title: 'التعلم التفاعلي',
        description: 'منهجية تعليمية تركز على المشاركة والتطبيق العملي'
      },
      {
        icon: Users,
        title: 'مجموعات صغيرة',
        description: 'بيئة تعليمية حميمة تضمن الاهتمام الشخصي'
      },
      {
        icon: Clock,
        title: 'جدول مرن',
        description: 'ورش قصيرة ومكثفة تناسب جدولك اليومي'
      },
      {
        icon: Target,
        title: 'مهارات عملية',
        description: 'تركيز على المهارات التي يمكن تطبيقها فوراً'
      }
    ],
    backToHome: 'العودة للرئيسية',
    registerNow: 'سجل الآن',
    aboutWorkshops: 'عن الورش'
  } : {
    title: 'Nawa Workshop',
    description: 'Interactive workshops designed to build practical skills and knowledge for personal and professional development',
    heroDescription: 'Specialized workshops focused on practical application and interactive learning.',
    features: [
      {
        icon: Lightbulb,
        title: 'Interactive Learning',
        description: 'Educational methodology focused on participation and practical application'
      },
      {
        icon: Users,
        title: 'Small Groups',
        description: 'Intimate learning environment ensuring personal attention'
      },
      {
        icon: Clock,
        title: 'Flexible Schedule',
        description: 'Short, intensive workshops that fit your daily schedule'
      },
      {
        icon: Target,
        title: 'Practical Skills',
        description: 'Focus on skills that can be applied immediately'
      }
    ],
    backToHome: 'Back to Home',
    registerNow: 'Register Now',
    aboutWorkshops: 'About Workshops'
  };

  return (
    <div className="relative">
      {/* Background */}
      <div className="fixed inset-0 bg-gradient-to-br from-orange-900 via-red-900 to-pink-900 -z-10"></div>
      
      {/* Hero Banner */}
      <section className="text-white py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-orange-600/80 to-red-600/80"></div>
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
                <div className="w-16 h-16 bg-orange-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <feature.icon className="w-8 h-8 text-orange-600" />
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

      {/* About Workshops */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white/95 backdrop-blur-sm rounded-xl p-8">
            <h2 className={`font-bold text-3xl text-primary mb-6 text-center ${language === 'ar' ? 'font-cairo' : 'font-montserrat'}`}>
              {content.aboutWorkshops}
            </h2>
            <div className="space-y-6 text-gray-700">
              <p>
                {language === 'ar' 
                  ? 'ورش نواة هي سلسلة من ورش العمل التفاعلية المصممة خصيصاً لتطوير المهارات العملية والمعرفة التي يحتاجها الشباب في حياتهم الشخصية والمهنية.'
                  : 'Nawa Workshops are a series of interactive workshops specifically designed to develop practical skills and knowledge that young people need in their personal and professional lives.'
                }
              </p>
              <p>
                {language === 'ar' 
                  ? 'نحن نركز على التعلم التطبيقي والتفاعل المباشر بين المشاركين والمدربين، مما يضمن بيئة تعليمية ثرية ومثمرة للجميع.'
                  : 'We focus on applied learning and direct interaction between participants and trainers, ensuring a rich and fruitful learning environment for everyone.'
                }
              </p>
              <div className="text-center pt-6">
                <PrimaryButton
                  size="lg"
                  onClick={navigateToContact}
                >
                  {content.registerNow}
                </PrimaryButton>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}