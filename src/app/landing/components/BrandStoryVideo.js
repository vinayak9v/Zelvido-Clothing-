'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

export default function BrandStorySequence() {
  const canvasRef = useRef(null);
  const sectionRef = useRef(null);
  const imagesRef = useRef([]); 
  const [isLoaded, setIsLoaded] = useState(false);

  // Total frames screenshot ke mutabiq 76 hain
  const frameCount = 76; 

  const currentFrame = (index) => {
    const paddedIndex = index.toString().padStart(3, '0');
    return `/video/ezgif-361a7735193c1e6c-jpg/ezgif-frame-${paddedIndex}.jpg`;
  };

  useEffect(() => {
    let loadedImages = 0;
    for (let i = 1; i <= frameCount; i++) {
      const img = new window.Image();
      img.src = currentFrame(i);
      imagesRef.current.push(img);
      
      img.onload = () => {
        loadedImages++;
        if (loadedImages === frameCount) {
          setIsLoaded(true);
        }
        if (i === 1) {
          renderImage(img);
        }
      };
    }
  }, []);

  const renderImage = (img) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const canvasRatio = canvas.width / canvas.height;
    const imgRatio = img.width / img.height;
    let renderWidth, renderHeight, x, y;

    if (canvasRatio > imgRatio) {
      renderWidth = canvas.width;
      renderHeight = canvas.width / imgRatio;
      x = 0;
      y = (canvas.height - renderHeight) / 2;
    } else {
      renderWidth = canvas.height * imgRatio;
      renderHeight = canvas.height;
      x = (canvas.width - renderWidth) / 2;
      y = 0;
    }

    ctx.drawImage(img, x, y, renderWidth, renderHeight);
  };

  useEffect(() => {
    const handleScroll = () => {
      if (!canvasRef.current || !sectionRef.current) return;

      const section = sectionRef.current;
      const rect = section.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      const maxScroll = rect.height - windowHeight;
      const currentScroll = -rect.top;

      let scrollFraction = currentScroll / maxScroll;
      scrollFraction = Math.max(0, Math.min(1, scrollFraction)); 

      const frameIndex = Math.min(
        frameCount - 1,
        Math.floor(scrollFraction * frameCount)
      );

      requestAnimationFrame(() => {
        if (imagesRef.current[frameIndex]) {
          renderImage(imagesRef.current[frameIndex]);
        }
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    
    // Initial draw ke liye call
    handleScroll();

    window.addEventListener('resize', () => {
      if (imagesRef.current.length > 0) renderImage(imagesRef.current[0]);
    });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', () => {});
    };
  }, [isLoaded]); 

  return (
    <section 
      ref={sectionRef} 
      // 300vh height ensures 76 frames play smoothly over a longer scroll
      className="relative w-full h-[300vh] bg-black font-sans" 
    >
      <div className="sticky top-0 w-full h-screen overflow-hidden flex items-center justify-center">
        
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full z-0"
        />

        <div className="absolute inset-0 bg-black/50 sm:bg-black/40 z-10 pointer-events-none" />

        <div className="relative z-20 flex flex-col items-center justify-center text-center px-5 sm:px-8 max-w-4xl mx-auto w-full">
          <p className="text-[10px] sm:text-xs md:text-sm font-bold tracking-[0.3em] text-gray-300 uppercase mb-4 sm:mb-6">
            The Zelvido Movement
          </p>
          
          <h2 className="text-4xl sm:text-5xl md:text-7xl font-black text-white uppercase tracking-tight leading-[1.1] mb-6">
            Defy The <br className="sm:hidden" /> Ordinary.
          </h2>
          
          <p className="text-xs sm:text-sm md:text-base text-gray-200 font-light max-w-lg mx-auto mb-8 md:mb-10 leading-relaxed">
            It's not just about what you wear. It's about where you're going. Step into the future of streetwear with our latest campaign.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
            <Link href="/collections" className="w-full sm:w-auto">
              <button className="w-full sm:w-auto bg-white text-black px-8 py-3.5 text-[11px] sm:text-xs font-black uppercase tracking-widest hover:bg-gray-200 transition-all active:scale-95 flex items-center justify-center gap-2">
                Explore Campaign
              </button>
            </Link>

            <Link href="/shop" className="w-full sm:w-auto">
              <button className="w-full sm:w-auto border border-white text-white px-8 py-3.5 text-[11px] sm:text-xs font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all active:scale-95 flex items-center justify-center gap-2 group">
                ShoP Now
              </button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}