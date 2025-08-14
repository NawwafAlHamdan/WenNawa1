'use client';

import { useLanguage } from '../language-context';
import { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// Placeholder partner data - replace with actual logos
const partnersData = [
  { name: 'KPMG', logo: '/images/partners/kpmg.webp', website: 'https://kpmg.com' },
  { name: 'Destination', logo: '/images/partners/destination.webp', website: 'https://destination.com' },
  { name: 'Pure', logo: '/images/partners/pure.webp', website: 'https://pure.com' },
  { name: 'Streams', logo: '/images/partners/streams.webp', website: 'https://streams.com' },
  { name: 'Boost', logo: '/images/partners/boost.webp', website: 'https://boost.com' },
  { name: 'Kafaa', logo: '/images/partners/kafaa.webp', website: 'https://kafaa.com' },
];

export const SponsorMarquee = () => {
  const { t } = useLanguage();
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const autoScrollRef = useRef<NodeJS.Timeout | null>(null);

  const scrollToIndex = (index: number) => {
    if (scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const firstItem = container.firstElementChild as HTMLElement;
      if (firstItem) {
        const itemWidth = firstItem.offsetWidth;
        const gap = 24; // gap-6
        const totalItemWidth = itemWidth + gap;
        
        container.scrollTo({
          left: index * totalItemWidth,
          behavior: 'smooth'
        });
      }
    }
  };

  const scrollLeft = () => {
    const newIndex = currentIndex > 0 ? currentIndex - 1 : partnersData.length - 1;
    setCurrentIndex(newIndex);
    scrollToIndex(newIndex);
  };

  const scrollRight = () => {
    const newIndex = currentIndex < partnersData.length - 1 ? currentIndex + 1 : 0;
    setCurrentIndex(newIndex);
    scrollToIndex(newIndex);
  };

  useEffect(() => {
    autoScrollRef.current = setInterval(() => {
      scrollRight();
    }, 6000);

    return () => {
      if (autoScrollRef.current) {
        clearInterval(autoScrollRef.current);
      }
    };
  }, [currentIndex]);

  const handleManualScroll = () => {
    if (autoScrollRef.current) {
      clearInterval(autoScrollRef.current);
    }
    autoScrollRef.current = setInterval(() => {
      scrollRight();
    }, 6000);
  };

  return (
    <section className="py-16 bg-white border-t border-gray-100 w-full">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="font-montserrat font-bold text-2xl md:text-3xl text-primary mb-4">
            {t('partners.title')}
          </h2>
          <p className="text-gray-600">{t('partners.subtitle')}</p>
        </div>

        {/* Partners Carousel */}
        <div className="relative max-w-6xl mx-auto">
          {/* Navigation Buttons */}
          <button
            onClick={() => {
              scrollLeft();
              handleManualScroll();
            }}
            className="absolute left-0 top-1/2 transform -translate-y-1/2 z-10 bg-white/80 hover:bg-white border border-gray-200 rounded-full p-2 shadow-lg transition-all duration-200 hover:shadow-xl"
            aria-label="Scroll left"
          >
            <ChevronLeft className="w-6 h-6 text-gray-600" />
          </button>

          <button
            onClick={() => {
              scrollRight();
              handleManualScroll();
            }}
            className="absolute right-0 top-1/2 transform -translate-y-1/2 z-10 bg-white/80 hover:bg-white border border-gray-200 rounded-full p-2 shadow-lg transition-all duration-200 hover:shadow-xl"
            aria-label="Scroll right"
          >
            <ChevronRight className="w-6 h-6 text-gray-600" />
          </button>

          {/* Scrolling Container */}
          <div
            ref={scrollContainerRef}
            className="flex gap-6 overflow-x-auto scrollbar-hide px-16"
            style={{ scrollSnapType: 'x mandatory' }}
          >
            {partnersData.map((partner, index) => (
              <div
                key={index}
                className="flex-shrink-0 w-48 h-24 bg-white rounded-xl border border-gray-200 hover:border-primary/30 shadow-sm hover:shadow-md transition-all duration-300 group"
                style={{ scrollSnapAlign: 'start' }}
              >
                <a
                  href={partner.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full h-full p-4 flex items-center justify-center"
                >
                  <img
                    src={partner.logo}
                    alt={`${partner.name} logo`}
                    className="max-w-full max-h-full object-contain grayscale hover:grayscale-0 transition-all duration-300 group-hover:scale-110"
                  />
                </a>
              </div>
            ))}
          </div>

          {/* Indicator Dots */}
          <div className="flex justify-center mt-8 gap-2">
            {partnersData.map((_, index) => (
              <button
                key={index}
                onClick={() => {
                  setCurrentIndex(index);
                  scrollToIndex(index);
                  handleManualScroll();
                }}
                className={`w-2 h-2 rounded-full transition-all duration-200 ${
                  index === currentIndex ? 'bg-primary' : 'bg-gray-300'
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};