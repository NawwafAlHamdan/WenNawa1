import { Navigation } from '@/components/navigation';
import { Footer } from '@/components/footer';
import { LanguageProvider } from '@/components/language-context';
import { ScrollToTop } from '@/components/sections/scroll-to-top';

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <LanguageProvider>
      <div className="min-h-screen flex flex-col">
        <Navigation />
        <main className="flex-grow">
          {children}
        </main>
        <Footer />
        <ScrollToTop />
      </div>
    </LanguageProvider>
  );
}