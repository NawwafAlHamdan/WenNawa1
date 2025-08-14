'use client';

import { useState } from 'react';
import { useLanguage } from '../language-context';
import { ChevronLeft, ChevronRight, X, ZoomIn } from 'lucide-react';

export const RecentWorks = () => {
  const { language } = useLanguage();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalSlide, setModalSlide] = useState(0);

  // Placeholder images - replace with actual images
  const ctpImages = [
    { src: '/images/ctp/1.webp', alt: 'CTP Program Session 1' },
    { src: '/images/ctp/2.webp', alt: 'CTP Program Session 2' },
    { src: '/images/ctp/3.webp', alt: 'CTP Program Session 3' },
    { src: '/images/ctp/4.webp', alt: 'CTP Program Session 4' },
    { src: '/images/ctp/5.webp', alt: 'CTP Program Session 5' },
    { src: '/images/ctp/6.webp', alt: 'CTP Program Session 6' },
  ];

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % ctpImages.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + ctpImages.length) % ctpImages.length);
  };

  const openModal = (index: number) => {
    setModalSlide(index);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const nextModalSlide = () => {
    setModalSlide((prev) => (prev + 1) % ctpImages.length);
  };

  const prevModalSlide = () => {
    setModalSlide((prev) => (prev - 1 + ctpImages.length) % ctpImages.length);
  };

  return (
    <>
      <section id="recent-works" className="py-16 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className={`font-bold text-3xl md:text-4xl text-primary mb-6 ${language === 'ar' ? 'font-cairo' : 'font-montserrat'}`}>
              {language === 'ar' ? 'أعمالنا الحديثة' : 'Recent Works'}
            </h2>
            <p className={`text-lg text-gray-600 max-w-3xl mx-auto ${language === 'ar' ? 'text-right' : 'text-left'}`}>
              {language === 'ar' 
                ? 'لقطات من أول برنامج تدريبي استشاري نقوم به في جدة، حيث تعلم المشاركون مهارات الاستشارة العملية من خبراء الصناعة.'
                : 'Moments from our first Consulting Training Program in Jeddah, where participants learned practical consulting skills from industry experts.'
              }
            </p>
          </div>
          
          <div className="relative bg-white rounded-2xl shadow-lg overflow-hidden">
            <div className="relative h-96 md:h-[500px] group">
              <img
                src={ctpImages[currentSlide].src}
                alt={ctpImages[currentSlide].alt}
                className="w-full h-full object-cover cursor-pointer transition-all duration-150"
                onClick={() => openModal(currentSlide)}
              />
              
              {/* Zoom overlay */}
              <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-150 flex items-center justify-center cursor-pointer"
                   onClick={() => openModal(currentSlide)}>
                <ZoomIn className="w-12 h-12 text-white" />
              </div>
              
              {/* Navigation buttons */}
              <button
                onClick={prevSlide}
                className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-gray-800 p-2 rounded-full shadow-lg transition-all duration-200"
                aria-label="Previous slide"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                onClick={nextSlide}
                className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-gray-800 p-2 rounded-full shadow-lg transition-all duration-200"
                aria-label="Next slide"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>
            
            {/* Thumbnail navigation */}
            <div className="p-4 bg-gray-50">
              <div className="flex gap-2 overflow-x-auto scrollbar-hide">
                {ctpImages.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentSlide(index)}
                    className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all duration-200 ${
                      currentSlide === index ? 'border-primary' : 'border-gray-300'
                    }`}
                  >
                    <img
                      src={image.src}
                      alt={image.alt}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
          <button
            onClick={closeModal}
            className="absolute top-4 right-4 text-white hover:text-gray-300 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-8 h-8" />
          </button>
          
          <button
            onClick={prevModalSlide}
            className="absolute left-4 text-white hover:text-gray-300 transition-colors"
            aria-label="Previous image"
          >
            <ChevronLeft className="w-8 h-8" />
          </button>
          
          <img
            src={ctpImages[modalSlide].src}
            alt={ctpImages[modalSlide].alt}
            className="max-w-full max-h-full object-contain"
          />
          
          <button
            onClick={nextModalSlide}
            className="absolute right-4 text-white hover:text-gray-300 transition-colors"
            aria-label="Next image"
          >
            <ChevronRight className="w-8 h-8" />
          </button>
        </div>
      )}
    </>
  );
};