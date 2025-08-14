'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface LanguageContextType {
  language: 'en' | 'ar';
  direction: 'ltr' | 'rtl';
  toggleLanguage: () => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

// Full translations for all sections
const translations = {
  en: {
    // Navigation
    'nav.home': 'Home',
    'nav.about': 'About Us',
    'nav.impact': 'Impact',
    'nav.programs': 'Programs',
    'nav.contact': 'Contact',
    'nav.becomeaSponsor': 'Become a Sponsor',
    
    // Hero
    'hero.title': 'Empowering Youth for Global Impact',
    'hero.subtitle': 'Building tomorrow\'s leaders through innovative educational programs',
    
    // Elevator Pitch
    'pitch.title': 'About Nawa',
    'pitch.paragraph1': 'Nawa is a leading organization dedicated to empowering youth through innovative educational programs and leadership development initiatives.',
    'pitch.paragraph2': 'We believe in the potential of young minds to create positive change in their communities and the world.',
    'pitch.paragraph3': 'Through our comprehensive programs, we provide the tools, knowledge, and opportunities needed for success.',
    
    // Stats
    'stats.students': 'Students Empowered',
    'stats.programs': 'Programs Delivered',
    'stats.partners': 'Partners Worldwide',
    
    // Programs
    'programs.title': 'Our Programs',
    'programs.subtitle': 'Comprehensive solutions for youth development',
    'programs.career.title': 'Nawa Career',
    'programs.career.description': 'Professional development and career guidance for young professionals',
    'programs.conferences.title': 'Nawa Conferences',
    'programs.conferences.description': 'International conferences bringing together global thought leaders',
    'programs.mun.title': 'Saudi MUN Association',
    'programs.mun.description': 'Model United Nations training for diplomatic and debate skills',
    'programs.learnMore': 'Learn More',
    'programs.sponsorPrograms': 'Sponsor Our Programs',
    
    // Partners
    'partners.title': 'Our Partners',
    'partners.subtitle': 'Working together to empower the next generation',
    
    // Newsletter
    'newsletter.title': 'Stay Updated',
    'newsletter.description': 'Subscribe to our newsletter for the latest updates on programs and opportunities',
    'newsletter.placeholder': 'Enter your email address',
    'newsletter.subscribe': 'Subscribe',
    'newsletter.privacy': 'We respect your privacy and never share your information.',
    
    // Contact
    'contact.title': 'Get In Touch',
    'contact.subtitle': 'Ready to get involved? We\'d love to hear from you.',
    'contact.getInTouch': 'Contact Information',
    'contact.description': 'Have questions about our programs or interested in partnering with us? Reach out to our team.',
    'contact.address': 'Address',
    'contact.phone': 'Phone',
    'contact.email': 'Email',
    'contact.form.name': 'Full Name',
    'contact.form.namePlaceholder': 'Enter your full name',
    'contact.form.organization': 'Organization',
    'contact.form.organizationPlaceholder': 'Enter your organization',
    'contact.form.email': 'Email Address',
    'contact.form.emailPlaceholder': 'Enter your email address',
    'contact.form.phone': 'Phone Number',
    'contact.form.interest': 'Area of Interest',
    'contact.form.selectInterest': 'Select your area of interest',
    'contact.form.sponsorship': 'Sponsorship Opportunities',
    'contact.form.partnership': 'Partnership',
    'contact.form.programs': 'Program Information',
    'contact.form.other': 'Other',
    'contact.form.message': 'Message',
    'contact.form.messagePlaceholder': 'Tell us about your interest or inquiry',
    'contact.form.send': 'Send Message',
    'contact.form.sending': 'Sending...',
    
    // Footer
    'footer.description': 'Nawa is dedicated to empowering youth through innovative educational programs and leadership development.',
    'footer.contact': 'Contact Us',
    'footer.quickLinks': 'Quick Links',
    'footer.ourPrograms': 'Our Programs',
    'footer.copyright': '© 2024 Nawa. All rights reserved.',
  },
  ar: {
    // Navigation
    'nav.home': 'الرئيسية',
    'nav.about': 'من نحن',
    'nav.impact': 'الأثر',
    'nav.programs': 'برامجنا',
    'nav.contact': 'تواصل معنا',
    'nav.becomeaSponsor': 'كن راعياً',
    
    // Hero
    'hero.title': 'تمكين الشباب لتأثير عالمي',
    'hero.subtitle': 'بناء قادة الغد من خلال برامج تعليمية مبتكرة',
    
    // Elevator Pitch
    'pitch.title': 'عن نواة',
    'pitch.paragraph1': 'نواة منظمة رائدة مكرسة لتمكين الشباب من خلال برامج تعليمية مبتكرة ومبادرات تطوير القيادة.',
    'pitch.paragraph2': 'نؤمن بإمكانات العقول الشابة لإحداث تغيير إيجابي في مجتمعاتهم والعالم.',
    'pitch.paragraph3': 'من خلال برامجنا الشاملة، نوفر الأدوات والمعرفة والفرص اللازمة للنجاح.',
    
    // Stats
    'stats.students': 'طالب مُمكّن',
    'stats.programs': 'برنامج منجز',
    'stats.partners': 'شريك عالمي',
    
    // Programs
    'programs.title': 'برامجنا',
    'programs.subtitle': 'حلول شاملة لتنمية الشباب',
    'programs.career.title': 'نواة المهني',
    'programs.career.description': 'التطوير المهني والتوجيه الوظيفي للشباب المحترفين',
    'programs.conferences.title': 'مؤتمرات نواة',
    'programs.conferences.description': 'مؤتمرات دولية تجمع قادة الفكر العالميين',
    'programs.mun.title': 'جمعية نموذج الأمم المتحدة السعودية',
    'programs.mun.description': 'تدريب نموذج الأمم المتحدة للمهارات الدبلوماسية والنقاش',
    'programs.learnMore': 'اعرف المزيد',
    'programs.sponsorPrograms': 'ارعَ برامجنا',
    
    // Partners
    'partners.title': 'شركاؤنا',
    'partners.subtitle': 'نعمل معاً لتمكين الجيل القادم',
    
    // Newsletter
    'newsletter.title': 'ابق على اطلاع',
    'newsletter.description': 'اشترك في نشرتنا الإخبارية للحصول على آخر التحديثات حول البرامج والفرص',
    'newsletter.placeholder': 'أدخل عنوان بريدك الإلكتروني',
    'newsletter.subscribe': 'اشتراك',
    'newsletter.privacy': 'نحن نحترم خصوصيتك ولا نشارك معلوماتك أبداً.',
    
    // Contact
    'contact.title': 'تواصل معنا',
    'contact.subtitle': 'مستعد للمشاركة؟ نحن نحب أن نسمع منك.',
    'contact.getInTouch': 'معلومات التواصل',
    'contact.description': 'هل لديك أسئلة حول برامجنا أو مهتم بالشراكة معنا؟ تواصل مع فريقنا.',
    'contact.address': 'العنوان',
    'contact.phone': 'الهاتف',
    'contact.email': 'البريد الإلكتروني',
    'contact.form.name': 'الاسم الكامل',
    'contact.form.namePlaceholder': 'أدخل اسمك الكامل',
    'contact.form.organization': 'المنظمة',
    'contact.form.organizationPlaceholder': 'أدخل منظمتك',
    'contact.form.email': 'عنوان البريد الإلكتروني',
    'contact.form.emailPlaceholder': 'أدخل عنوان بريدك الإلكتروني',
    'contact.form.phone': 'رقم الهاتف',
    'contact.form.interest': 'مجال الاهتمام',
    'contact.form.selectInterest': 'اختر مجال اهتمامك',
    'contact.form.sponsorship': 'فرص الرعاية',
    'contact.form.partnership': 'الشراكة',
    'contact.form.programs': 'معلومات البرامج',
    'contact.form.other': 'أخرى',
    'contact.form.message': 'الرسالة',
    'contact.form.messagePlaceholder': 'أخبرنا عن اهتمامك أو استفسارك',
    'contact.form.send': 'إرسال الرسالة',
    'contact.form.sending': 'جاري الإرسال...',
    
    // Footer
    'footer.description': 'نواة مكرسة لتمكين الشباب من خلال البرامج التعليمية المبتكرة وتطوير القيادة.',
    'footer.contact': 'تواصل معنا',
    'footer.quickLinks': 'روابط سريعة',
    'footer.ourPrograms': 'برامجنا',
    'footer.copyright': '© 2024 نواة. جميع الحقوق محفوظة.',
  }
};

interface LanguageProviderProps {
  children: ReactNode;
}

export const LanguageProvider = ({ children }: LanguageProviderProps) => {
  const [language, setLanguage] = useState<'en' | 'ar'>('en');
  const direction = language === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    document.documentElement.setAttribute('lang', language);
    document.documentElement.setAttribute('dir', direction);
    document.body.className = language === 'ar' ? 'font-tajawal' : 'font-inter';
  }, [language, direction]);

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'ar' : 'en');
  };

  const t = (key: string): string => {
    return (translations[language] as Record<string, string>)[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, direction, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};