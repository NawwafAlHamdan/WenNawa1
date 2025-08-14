import { Hero } from '@/components/hero';
import { ElevatorPitch } from '@/components/sections/elevator-pitch';
import { StatsCounters } from '@/components/sections/stats-counters';
import { ProgramsGrid } from '@/components/sections/programs-grid';
import { RecentWorks } from '@/components/sections/recent-works';
import { SponsorMarquee } from '@/components/sections/sponsor-marquee';
import { NewsletterSignup } from '@/components/sections/newsletter-signup';
import { Contact } from '@/components/sections/contact';

export default function HomePage() {
  return (
    <>
      <section id="home">
        <Hero />
      </section>
      <section id="about">
        <ElevatorPitch />
      </section>
      <section id="impact">
        <StatsCounters />
      </section>
      <ProgramsGrid />
      <RecentWorks />
      <SponsorMarquee />
      <NewsletterSignup />
      <Contact />
    </>
  );
}