'use client';

import { useLanguage } from "@/components/language-context";

export function TermsOfServiceContent() {
  const { language } = useLanguage();

  const content = language === 'ar' ? {
    title: 'شروط الخدمة',
    sections: [
      {
        title: 'القبول بالشروط',
        content: 'باستخدام خدمات نواة، فإنك توافق على الالتزام بهذه الشروط والأحكام. إذا كنت لا توافق على أي من هذه الشروط، يُرجى عدم استخدام خدماتنا.'
      },
      {
        title: 'استخدام الخدمات',
        content: 'تلتزم باستخدام خدماتنا بطريقة قانونية ومناسبة. لا يُسمح بأي استخدام قد يضر بالخدمة أو المستخدمين الآخرين.'
      },
      {
        title: 'الخصوصية',
        content: 'نحترم خصوصيتك ونحمي معلوماتك الشخصية وفقاً لسياسة الخصوصية الخاصة بنا.'
      },
      {
        title: 'تواصل معنا',
        content: 'إذا كان لديك أسئلة حول شروط الخدمة، تواصل معنا على: info@nawa.sa'
      }
    ]
  } : {
    title: 'Terms of Service',
    sections: [
      {
        title: 'Acceptance of Terms',
        content: 'By using Nawa\'s services, you agree to be bound by these terms and conditions. If you do not agree to any of these terms, please do not use our services.'
      },
      {
        title: 'Use of Services',
        content: 'You agree to use our services in a lawful and appropriate manner. Any use that may harm the service or other users is prohibited.'
      },
      {
        title: 'Privacy',
        content: 'We respect your privacy and protect your personal information in accordance with our Privacy Policy.'
      },
      {
        title: 'Contact Us',
        content: 'If you have questions about these Terms of Service, contact us at: info@nawa.sa'
      }
    ]
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h1 className="font-montserrat font-bold text-4xl text-primary mb-8">
          {content.title}
        </h1>
        
        <div className="prose prose-lg max-w-none prose-headings:text-primary space-y-8">
          {content.sections.map((section, index) => (
            <section key={index}>
              <h2 className="text-2xl font-bold mb-4 text-primary">
                {section.title}
              </h2>
              <p className="text-gray-600 leading-relaxed">
                {section.content}
              </p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}