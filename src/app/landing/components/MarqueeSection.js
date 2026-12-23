"use client";
import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";

const DEFAULT_ROW_1 = [
  "/at/v1.png", "/at/v2.png", "/at/v3.png", "/at/v4.png",
  "/at/v5.png", "/at/v6.png", "/at/v7.png", "/at/v8.png",
];

const DEFAULT_ROW_2 = [
  "/at/v9.png", "/at/v10.png", "/at/v11.png", "/at/v12.png",
  "/at/v13.png", "/at/v14.png", "/at/v15.png", "/at/v16.png", "/at/v17.png",
];

const MarqueeSection = () => {
  // Container ref for GSAP context
  const sectionRef = useRef(null);
  const textRef = useRef(null);
  const row1Ref = useRef(null);
  const row2Ref = useRef(null);

  // Admin se upload ki gayi images fetch hone tak / na hone par default images dikhte hain
  const [imagesRow1, setImagesRow1] = useState(DEFAULT_ROW_1);
  const [imagesRow2, setImagesRow2] = useState(DEFAULT_ROW_2);

  useEffect(() => {
    fetch("/api/zelvido/trending")
      .then((res) => res.json())
      .then((result) => {
        const urls = result?.data?.map((img) => img.imageUrl) || [];
        if (urls.length === 0) return;

        const mid = Math.ceil(urls.length / 2);
        setImagesRow1(urls.slice(0, mid));
        setImagesRow2(urls.slice(mid));
      })
      .catch((error) => console.error("Failed to fetch trending images", error));
  }, []);

  useEffect(() => {
    // gsap.context helps clean up animations when component unmounts
    let ctx = gsap.context(() => {
      
      // 1. Title Text Fade In & Slide Up
      gsap.from(textRef.current, {
        y: 40,
        opacity: 0,
        duration: 1.2,
        ease: "power3.out",
      });

      // 2. Images Pop-in Effect
      gsap.from(".gallery-img", {
        scale: 0.8,
        opacity: 0,
        duration: 1,
        stagger: 0.05, 
        ease: "back.out(1.5)",
      });

      // Row 1: Moves Left
      const tween1 = gsap.to(row1Ref.current, {
        xPercent: -50,
        ease: "none",
        duration: 25, 
        repeat: -1,
      });

      // Row 2: Moves Right
      const tween2 = gsap.fromTo(
        row2Ref.current,
        { xPercent: -50 },
        {
          xPercent: 0,
          ease: "none",
          duration: 25, 
          repeat: -1,
        }
      );

      // --- FAST TO SLOW LOGIC ---
      tween1.timeScale(20);
      tween2.timeScale(20);

      gsap.to([tween1, tween2], {
        timeScale: 1, 
        duration: 2.5, 
        ease: "expo.out", 
        delay: 3, 
      });

    }, sectionRef);

    return () => ctx.revert(); 
  }, []);

  return (
    <section ref={sectionRef} className="bg-black py-10 md:py-10 overflow-hidden relative">
      
      {/* Title / Heading for the section */}
      {/* Margin-bottom adjust kiya mobile ke liye (mb-6) aur text size (text-2xl) */}
      <div className="container mx-auto px-4 md:px-6 mb-6 md:mb-12" ref={textRef}>
        <h2 className="text-white text-2xl md:text-4xl font-bold uppercase tracking-wide">
          Trending <span className="text-gray-500"></span>
        </h2>
      </div>

      {/* Row 1 - Moving Left */}
      {/* Mobile par rows ke beech ka gap kam kiya hai (mb-4) */}
      <div className="flex w-max mb-4 md:mb-8" ref={row1Ref}>
        {[...imagesRow1, ...imagesRow1].map((src, index) => (
          <div 
            key={index} 
            // Width Responsive: Mobile -> 180px, Tablet -> 250px, Laptop -> 350px, Desktop -> 400px
            // Margin (Gap): Mobile -> mx-2, Desktop -> mx-4
            className="gallery-img relative w-[180px] sm:w-[250px] md:w-[350px] lg:w-[400px] h-[150px] sm:h-[200px] md:h-[250px] mx-2 md:mx-4 shrink-0"
          >
            <Image
              src={src}
              alt={`Gallery 1 - ${index}`}
              fill
              quality={65}
              sizes="(max-width: 640px) 180px, (max-width: 768px) 250px, (max-width: 1024px) 350px, 400px"
              className="object-cover rounded-lg md:rounded-xl border border-gray-800 grayscale hover:grayscale-0 transition-all duration-500"
            />
          </div>
        ))}
      </div>

      {/* Row 2 - Moving Right */}
      <div className="flex w-max" ref={row2Ref}>
        {[...imagesRow2, ...imagesRow2].map((src, index) => (
          <div
            key={index}
            className="gallery-img relative w-[180px] sm:w-[250px] md:w-[350px] lg:w-[400px] h-[150px] sm:h-[200px] md:h-[250px] mx-2 md:mx-4 shrink-0"
          >
            <Image
              src={src}
              alt={`Gallery 2 - ${index}`}
              fill
              quality={65}
              sizes="(max-width: 640px) 180px, (max-width: 768px) 250px, (max-width: 1024px) 350px, 400px"
              className="object-cover rounded-lg md:rounded-xl border border-gray-800 grayscale hover:grayscale-0 transition-all duration-500"
            />
          </div>
        ))}
      </div>

      {/* Gradient overlays */}
      {/* Mobile par overlay width (w-12) kam ki gayi hai taaki images chipi hui na lagein */}
      <div className="absolute top-0 left-0 w-12 md:w-32 h-full bg-gradient-to-r from-black to-transparent pointer-events-none z-10"></div>
      <div className="absolute top-0 right-0 w-12 md:w-32 h-full bg-gradient-to-l from-black to-transparent pointer-events-none z-10"></div>
    </section>
  );
};

export default MarqueeSection;