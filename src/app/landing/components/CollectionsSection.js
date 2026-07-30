'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { ChevronRight, Loader2, Image as ImageIcon } from 'lucide-react';

export default function CollectionsSection() {
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Naya ref scroll container ko target karne ke liye
  const scrollRef = useRef(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch('/api/admin/categories?page=1&limit=4'); 
        if (response.ok) {
          const result = await response.json();
          
          let fetchedArray = [];
          if (Array.isArray(result)) fetchedArray = result;
          else if (result?.data?.data) fetchedArray = result.data.data;
          else if (result?.categories) fetchedArray = result.categories;
          else if (result?.data) fetchedArray = result.data;

          setCategories(fetchedArray);
        }
      } catch (error) {
        console.error('Failed to fetch categories:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCategories();
  }, []);

  // Automatic Scroll Logic
  useEffect(() => {
    if (categories.length === 0) return;

    const autoScroll = setInterval(() => {
      const container = scrollRef.current;
      if (container) {
        // Pura scrollable area minus jo screen par dikh raha hai
        const maxScroll = container.scrollWidth - container.clientWidth;
        
        // Agar end tak pahunch gaye, toh wapas start (0) par jao
        if (container.scrollLeft >= maxScroll - 10) {
          container.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          // Ek card ki width + gap nikal kar aage scroll karo
          const firstChild = container.children[0];
          const itemWidth = firstChild ? firstChild.clientWidth : container.clientWidth / 2;
          const gap = 16; // 1rem (gap-4 in Tailwind)
          
          container.scrollBy({ left: itemWidth + gap, behavior: 'smooth' });
        }
      }
    }, 3000); // Har 3 seconds me scroll hoga

    return () => clearInterval(autoScroll); // Cleanup on unmount
  }, [categories]);

  return (
    <section className="w-full bg-white py-12 md:py-10 font-sans overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center mb-8 md:mb-14">
          <p className="text-[9px] md:text-xs font-semibold tracking-widest text-gray-500 uppercase mb-2 md:mb-3">
            Our Collections
          </p>
          <h2 className="text-xl md:text-4xl font-extrabold text-black uppercase tracking-tight px-2">
            Built For Every Version Of You
          </h2>
          <div className="w-8 md:w-12 h-[2px] bg-black mx-auto mt-4 md:mt-6"></div>
        </div>

        {/* Loading State */}
        {isLoading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="animate-spin text-gray-400" size={40} />
          </div>
        ) : categories.length === 0 ? (
          <div className="text-center text-gray-500 py-10">
            No collections available right now.
          </div>
        ) : (
          <>
            {/* Category Container - Reference attached for auto-scroll */}
            <div 
              ref={scrollRef}
              className="flex overflow-x-auto md:grid md:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6 snap-x snap-mandatory pb-4 md:pb-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] scroll-smooth"
            >
              {categories.map((item) => (
                <Link 
                  href={`/category/${item.id || item._id}`} 
                  key={item.id || item._id} 
                  /* IMPORTANT: min-w-[45vw] ensure karega ki screen par at least 2 cards fit ho jayein */
                  className="group block h-full min-w-[46vw] sm:min-w-[30vw] md:min-w-0 snap-center shrink-0"
                >
                  {/* Padding ko p-4 kar diya taaki chote card me jagah bache */}
                  <div className="bg-[#f4f4f4] h-full flex flex-col items-center justify-center p-4 md:p-8 transition-colors duration-300 hover:bg-[#ececec]">
                    
                    {/* Image Wrapper - Height choti kar di mobile ke liye (h-24) */}
                    <div className="relative w-full h-24 sm:h-32 md:h-48 mb-4 md:mb-6 overflow-hidden flex items-center justify-center">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="object-contain w-full h-full drop-shadow-md md:drop-shadow-xl transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <ImageIcon size={32} className="text-gray-300 md:w-12 md:h-12" />
                      )}
                    </div>

                    {/* Text Content */}
                    <div className="text-center mt-auto w-full px-1">
                      <h3 className="text-[11px] sm:text-sm md:text-[15px] font-bold text-black uppercase tracking-tighter md:tracking-wide mb-1 md:mb-2 line-clamp-1">
                        {item.name}
                      </h3>
                      <p className="text-[9px] md:text-xs text-gray-500 mb-3 md:mb-6 line-clamp-2 leading-tight">
                        {item.description || 'Explore our latest collection.'}
                      </p>
                      
                      {/* Shop Now Button Area */}
                      <div className="flex items-center justify-center gap-1 text-[9px] md:text-[11px] font-bold text-black uppercase tracking-wider md:tracking-widest transition-transform duration-300 group-hover:translate-x-1">
                        SHOP <ChevronRight size={12} strokeWidth={2.5} className="md:w-[14px] md:h-[14px]" />
                      </div>
                    </div>

                  </div>
                </Link>
              ))}
            </div>

            {/* View All Collections Button */}
            <div className="mt-8 md:mt-14 text-center">
              <Link 
                href="/shop" 
                className="inline-block bg-black text-white text-[10px] md:text-[11px] font-bold uppercase tracking-widest py-3 px-6 md:py-4 md:px-8 hover:bg-gray-800 transition-colors"
              >
                VIEW ALL COLLECTIONS
              </Link>
            </div>
          </>
        )}

      </div>
    </section>
  );
}