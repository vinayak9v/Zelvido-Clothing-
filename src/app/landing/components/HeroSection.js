'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Truck, ShieldCheck, RefreshCcw, ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';

const DEFAULT_SLIDES = [
  { id: 1, image: '/hero/hero.png' },
];

export default function HeroSection() {
  const [activeSlide, setActiveSlide] = useState(0);
  // Admin se upload ki gayi slides fetch hone tak / na hone par default slide dikhta hai
  const [slides, setSlides] = useState(DEFAULT_SLIDES);
  const containerRef = useRef(null);
  const imageRef = useRef(null);
  const textContainerRef = useRef(null);
  const autoPlayRef = useRef(null);

  useEffect(() => {
    fetch('/api/zelvido/hero')
      .then((res) => res.json())
      .then((result) => {
        const fetched = result?.data || [];
        if (fetched.length === 0) return;

        setSlides(fetched.map((img) => ({ id: img.id, image: img.imageUrl })));
        setActiveSlide(0);
      })
      .catch((error) => console.error('Failed to fetch hero images', error));
  }, []);

  // Function to move to next slide
  const nextSlide = () => {
    setActiveSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  };

  // Function to move to previous slide
  const prevSlide = () => {
    setActiveSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  // 1. Automatic Loop (Auto-Play) Logic
  useEffect(() => {
    autoPlayRef.current = setInterval(() => {
      nextSlide();
    }, 4500);

    return () => {
      if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    };
  }, [activeSlide]);

  const handleManualNext = () => {
    if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    nextSlide();
  };

  const handleManualPrev = () => {
    if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    prevSlide();
  };

  // 2. Initial Page Load Animation
  useGSAP(() => {
    const tl = gsap.timeline();

    tl.from('.animate-text', {
      y: 60,
      opacity: 0,
      duration: 1.2,
      stagger: 0.15,
      ease: 'power4.out',
    });

    tl.from('.animate-feature', {
      y: 30,
      opacity: 0,
      duration: 1,
      stagger: 0.1,
      ease: 'power3.out',
    }, '-=0.8'); 

  }, { scope: containerRef });

  // 3. Advanced Smooth Scrolling Image & Subtle Text Transition
  useGSAP(() => {
    // immediateRender: false -- so the "from" values (which hide the image) only ever
    // get applied once the tween actually starts ticking. If GSAP's ticker never fires
    // (rAF throttled by tab backgrounding, a slow device, etc.), the image is left at
    // its natural CSS state -- fully visible -- instead of stuck invisible forever.
    gsap.fromTo(
      imageRef.current,
      {
        opacity: 0,
        scale: 1.08,
        clipPath: 'inset(0% 0% 0% 100%)',
      },
      {
        opacity: 1,
        scale: 1,
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 1.4,
        ease: 'power4.inOut',
        immediateRender: false,
      }
    );

    gsap.fromTo('.animate-title-slide',
      { y: 15, opacity: 0.7 },
      { y: 0, opacity: 1, duration: 0.8, ease: 'power2.out', immediateRender: false }
    );

    // revertOnUpdate: without this, useGSAP's deferred-cleanup path (used whenever
    // `dependencies` is non-empty) breaks under React 19 Strict Mode's double-invoked
    // mount effects in dev -- the tween gets created but the context it lives in ends
    // up reverted/dead, so the image and slide title stay frozen at their `from` values
    // (invisible) forever instead of animating in.
  }, { dependencies: [activeSlide], scope: containerRef, revertOnUpdate: true });


  return (
    <section ref={containerRef} className="relative w-full min-h-[90vh] bg-black text-white overflow-hidden flex flex-col justify-between font-sans select-none">
      
      {/* Background Image Container */}
      <div className="absolute inset-0 w-full h-full md:w-[60%] md:left-[40%] z-0">
        <div className="relative w-full h-full overflow-hidden">
          
          {/* Image Wrapper - Animated with GSAP */}
          <div ref={imageRef} className="absolute inset-0 w-full h-full will-change-transform">
            <Image
              src={slides[activeSlide].image}
              alt="Zelvido Clothing"
              fill
              sizes="(max-width: 768px) 100vw, 60vw"
              quality={75}
              className="object-cover md:object-contain object-center md:object-right transform transition-transform duration-700 ease-out"
              preload={activeSlide === 0}
            />
          </div>

          {/* Dark gradient fade: Bottom-up on mobile, Left-right on desktop */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/70 to-transparent md:bg-gradient-to-r md:from-black md:via-black/85 md:to-transparent md:w-1/2 pointer-events-none z-[1]" />
        </div>
      </div>

      {/* Main Content Component */}
      <div className="relative z-10 flex-1 flex items-center px-5 sm:px-8 md:px-20 pt-20 md:pt-0">
        
        {/* Left Vertical Pagination Track (Desktop Only) */}
        <div className="hidden md:flex flex-col items-center gap-6 mr-16">
          {slides.map((slide, index) => (
            <div key={slide.id} className="flex flex-col items-center gap-2 cursor-pointer" onClick={() => {
              if (autoPlayRef.current) clearInterval(autoPlayRef.current);
              setActiveSlide(index);
            }}>
              <span className={`text-xs font-bold tracking-wider transition-all duration-500 ${activeSlide === index ? 'text-white scale-110 font-black' : 'text-gray-600 hover:text-gray-400'}`}>
                0{index + 1}
              </span>
              <div className={`w-[2px] transition-all duration-700 ease-out ${activeSlide === index ? 'h-14 bg-white' : 'h-0 bg-transparent'}`} />
            </div>
          ))}
        </div>

        {/* Text Area Details */}
        <div ref={textContainerRef} className="w-full max-w-xl">
          <p className="animate-text text-gray-400 text-[10px] sm:text-xs tracking-[0.3em] font-black mb-3 md:mb-4">
            NEW COLLECTION 2026
          </p>
          <h1 className="animate-text animate-title-slide text-4xl sm:text-5xl md:text-7xl font-extrabold uppercase leading-[1.1] mb-4 md:mb-6 tracking-tight">
            Move Bold. <br /> Live Fearless.
          </h1>
          <p className="animate-text text-gray-300 text-sm md:text-base mb-8 md:mb-10 max-w-sm leading-relaxed font-light">
            Zelvido is more than clothing. <br className="hidden sm:block" /> It&apos;s a bold statement of who you are.
          </p>

          {/* Action Buttons (Stacked on mobile, side-by-side on sm+) */}
          <div className="animate-text flex flex-col sm:flex-row items-center gap-3 sm:gap-4 w-full sm:w-auto">
            <Link href='/shop' className="w-full sm:w-auto">
              <button className="w-full bg-white text-black px-8 py-3.5 text-xs font-black tracking-widest hover:bg-gray-200 transition-all active:scale-95">
                SHOP NOW
              </button>
            </Link>

            <Link href="/collections" className="w-full sm:w-auto">
              <button className="w-full border-2 border-white text-white px-8 py-3.5 text-xs font-black tracking-widest hover:bg-white hover:text-black transition-all active:scale-95">
                EXPLORE COLLECTIONS
              </button>
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Features Bar Component */}
      <div className="relative z-10 w-full px-5 sm:px-8 md:px-20 py-6 mt-8 md:mt-0 border-t border-gray-900 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 lg:gap-0 bg-black/80 backdrop-blur-md">
        
       <div className="flex flex-row flex-nowrap items-center justify-between gap-1 sm:gap-5 md:gap-8 lg:gap-16 w-full lg:w-auto overflow-hidden">
          
          {/* Feature Item 1 */}
          <div className="animate-feature flex items-center gap-1.5 sm:gap-3.5 shrink-0">
            <div className="p-1.5 sm:p-2.5 bg-neutral-900 rounded-lg border border-neutral-800 shrink-0">
              <Truck className="text-white w-3.5 h-3.5 sm:w-[18px] sm:h-[18px]" strokeWidth={1.5} />
            </div>
            <div>
              <p className="text-[9px] sm:text-xs font-bold uppercase tracking-tight sm:tracking-wider whitespace-nowrap">Free Shipping</p>
              <p className="hidden sm:block text-[10px] text-gray-500 mt-0.5">On orders above ₹999</p>
            </div>
          </div>
          
          {/* Feature Item 2 */}
          <div className="animate-feature flex items-center gap-1.5 sm:gap-3.5 shrink-0">
            <div className="p-1.5 sm:p-2.5 bg-neutral-900 rounded-lg border border-neutral-800 shrink-0">
              <ShieldCheck className="text-white w-3.5 h-3.5 sm:w-[18px] sm:h-[18px]" strokeWidth={1.5} />
            </div>
            <div>
              <p className="text-[9px] sm:text-xs font-bold uppercase tracking-tight sm:tracking-wider whitespace-nowrap">1 Yr Warranty</p>
              <p className="hidden sm:block text-[10px] text-gray-500 mt-0.5">For all products</p>
            </div>
          </div>

          {/* Feature Item 3 */}
          <div className="animate-feature flex items-center gap-1.5 sm:gap-3.5 shrink-0">
            <div className="p-1.5 sm:p-2.5 bg-neutral-900 rounded-lg border border-neutral-800 shrink-0">
              <RefreshCcw className="text-white w-3.5 h-3.5 sm:w-[18px] sm:h-[18px]" strokeWidth={1.5} />
            </div>
            <div>
              <p className="text-[9px] sm:text-xs font-bold uppercase tracking-tight sm:tracking-wider whitespace-nowrap">Easy Returns</p>
              <p className="hidden sm:block text-[10px] text-gray-500 mt-0.5">Simple 7-day process</p>
            </div>
          </div>
          
        </div>

        {/* Liquid Slider Navigation Controls */}
        <div className="animate-feature flex items-center gap-4 w-full lg:w-auto justify-end lg:justify-start">
          <button 
            onClick={handleManualPrev}
            className="w-12 h-12 rounded-full border border-neutral-800 flex items-center justify-center hover:border-white hover:bg-white hover:text-black transition-all active:scale-90"
            aria-label="Previous Slide"
          >
            <ChevronLeft size={20} />
          </button>
          <button 
            onClick={handleManualNext}
            className="w-12 h-12 rounded-full border border-neutral-800 flex items-center justify-center hover:border-white hover:bg-white hover:text-black transition-all active:scale-90"
            aria-label="Next Slide"
          >
            <ChevronRight size={20} />
          </button>
        </div>

      </div>
    </section>
  );
}