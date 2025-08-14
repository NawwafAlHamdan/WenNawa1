'use client';

import { useEffect, useState } from "react";
import { useLanguage } from "@/components/language-context";

export function PrivacyPolicyContent() {
  const { t, language } = useLanguage();
  const [html, setHtml] = useState("");

  useEffect(() => {
    // Try to fetch pre-converted HTML file, fallback to default content
    fetch("/assets/privacy_policy.html")
      .then((res) => {
        if (!res.ok) throw new Error('File not found');
        return res.text();
      })
      .then(setHtml)
      .catch(() => {
        // Fallback content if HTML file doesn't exist
        setHtml(getDefaultPrivacyPolicy(language));
      });
  }, [language]);

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h1 className="font-montserrat font-bold text-4xl text-primary mb-8">
          {language === 'ar' ? 'سياسة الخصوصية' : 'Privacy Policy'}
        </h1>

        <div
          className="prose prose-lg max-w-none prose-headings:text-primary prose-a:text-primary hover:prose-a:text-blue-700"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
    </div>
  );
}

function getDefaultPrivacyPolicy(language: string): string {
  if (language === 'ar') {
    return `
      <div class="space-y-6">
        <section>
          <h2 class="text-2xl font-bold mb-4">مقدمة</h2>
          <p>تحترم شركة نواة الأثر خصوصيتك وتلتزم بحماية معلوماتك الشخصية. توضح سياسة الخصوصية هذه كيفية جمع واستخدام وحماية معلوماتك.</p>
        </section>
        
        <section>
          <h2 class="text-2xl font-bold mb-4">المعلومات التي نجمعها</h2>
          <p>نجمع المعلومات التي تقدمها لنا طوعياً، مثل:</p>
          <ul class="list-disc list-inside mt-2 space-y-1">
            <li>الاسم وعنوان البريد الإلكتروني</li>
            <li>رقم الهاتف والمنظمة</li>
            <li>معلومات الاتصال الأخرى</li>
          </ul>
        </section>
        
        <section>
          <h2 class="text-2xl font-bold mb-4">كيف نستخدم معلوماتك</h2>
          <p>نستخدم معلوماتك لتقديم خدماتنا والتواصل معك وتحسين تجربتك.</p>
        </section>
        
        <section>
          <h2 class="text-2xl font-bold mb-4">تواصل معنا</h2>
          <p>إذا كان لديك أسئلة حول سياسة الخصوصية، تواصل معنا على: info@nawa.sa</p>
        </section>
      </div>
    `;
  }
  
  return `
    <div class="space-y-6">
      <section>
        <h2 class="text-2xl font-bold mb-4">Introduction</h2>
        <p>Nawa respects your privacy and is committed to protecting your personal information. This Privacy Policy explains how we collect, use, and protect your information.</p>
      </section>
      
      <section>
        <h2 class="text-2xl font-bold mb-4">Information We Collect</h2>
        <p>We collect information that you voluntarily provide to us, such as:</p>
        <ul class="list-disc list-inside mt-2 space-y-1">
          <li>Name and email address</li>
          <li>Phone number and organization</li>
          <li>Other contact information</li>
        </ul>
      </section>
      
      <section>
        <h2 class="text-2xl font-bold mb-4">How We Use Your Information</h2>
        <p>We use your information to provide our services, communicate with you, and improve your experience.</p>
      </section>
      
      <section>
        <h2 class="text-2xl font-bold mb-4">Contact Us</h2>
        <p>If you have questions about this Privacy Policy, contact us at: info@nawa.sa</p>
      </section>
    </div>
  `;
}