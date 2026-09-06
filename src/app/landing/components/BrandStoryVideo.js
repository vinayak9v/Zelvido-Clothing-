'use client';

import Link from 'next/link';
import { Play } from 'lucide-react';

export default function BrandStoryVideo() {
  return (
    <section className="relative w-full min-h-[60vh] md:min-h-[80vh] flex items-center justify-center overflow-hidden font-sans">
      
      {/* Background Video */}
      {/* Note: 'promo-video.mp4' file ko apne 'public' folder mein rakhna hoga */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover z-0"
      >
        <source src="/video/videohh.mp4" />
        {/* Fallback image agar video load na ho */}
        Your browser does not support the video tag.
      </video>

      {/* Dark Overlay - Text ko clear dikhane ke liye */}
      <div className="absolute inset-0 bg-black/50 sm:bg-black/40 z-10 pointer-events-none" />

      {/* Text Content */}
      <div className="relative z-20 flex flex-col items-center justify-center text-center px-5 sm:px-8 max-w-4xl mx-auto w-full">
        
        {/* Small Tagline */}
        <p className="text-[10px] sm:text-xs md:text-sm font-bold tracking-[0.3em] text-gray-300 uppercase mb-4 sm:mb-6">
          The Zelvido Movement
        </p>
        
        {/* Main Heading */}
        <h2 className="text-4xl sm:text-5xl md:text-7xl font-black text-white uppercase tracking-tight leading-[1.1] mb-6">
          Defy The <br className="sm:hidden" /> Ordinary.
        </h2>
        
        {/* Description */}
        <p className="text-xs sm:text-sm md:text-base text-gray-200 font-light max-w-lg mx-auto mb-8 md:mb-10 leading-relaxed">
          It's not just about what you wear. It's about where you're going. Step into the future of streetwear with our latest campaign.
        </p>
        
        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
          
          <Link href="/collections" className="w-full sm:w-auto">
            <button className="w-full sm:w-auto bg-white text-black px-8 py-3.5 text-[11px] sm:text-xs font-black uppercase tracking-widest hover:bg-gray-200 transition-all active:scale-95 flex items-center justify-center gap-2">
              Explore Campaign
            </button>
          </Link>

          <Link href="/shop" className="w-full sm:w-auto">
            <button className="w-full sm:w-auto border border-white text-white px-8 py-3.5 text-[11px] sm:text-xs font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all active:scale-95 flex items-center justify-center gap-2 group">
              {/* <Play size={14} className="group-hover:text-black fill-transparent group-hover:fill-black transition-colors" /> */}
              ShoP Now
            </button>
          </Link>

        </div>
      </div>
      
    </section>
  );
}