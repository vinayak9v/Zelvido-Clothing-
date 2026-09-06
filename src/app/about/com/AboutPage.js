'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Zap, Globe, Users, ArrowRight, Image as ImageIcon } from 'lucide-react';

export default function AboutPage() {
  const coreValues = [
    {
      icon: <ShieldCheck size={28} strokeWidth={1.5} />,
      title: "Quality & Trust",
      description: "Operating transparently under GST: 23DRTPR1019D1ZU, we build long-term business relationships based on trust, quality, and service."
    },
    {
      icon: <Zap size={28} strokeWidth={1.5} />,
      title: "Durability & Style",
      description: "We combine modern designs with strong materials to deliver durable, comfortable, and affordable footwear for active lifestyles."
    },
    {
      icon: <Users size={28} strokeWidth={1.5} />,
      title: "Customer First",
      description: "Customer satisfaction is our top priority. Whether you are a retail buyer or a bulk buyer, we ensure every pair meets your expectations."
    },
    {
      icon: <Globe size={28} strokeWidth={1.5} />,
      title: "Nationwide Reach",
      description: "From our Delhi manufacturing unit to our Indore distribution center, we ensure timely delivery to customers across India."
    }
  ];

  return (
    <div className="min-h-screen bg-white font-sans flex flex-col pt-20 pb-24">
      
      {/* Page Header */}
      <div className="text-center px-4 mb-16 md:mb-24">
        <p className="text-xs font-semibold tracking-widest text-gray-500 uppercase mb-3">
          Behind The Brand
        </p>
        <h1 className="text-4xl md:text-6xl font-extrabold text-black uppercase tracking-tight">
          Our Story
        </h1>
        <div className="w-12 h-[2px] bg-black mx-auto mt-6"></div>
      </div>

      {/* Story Section - Image & Text */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full mb-24">
        <div className="flex flex-col lg:flex-row items-center gap-16">
          
          {/* Left: Image Placeholder */}
          <div className="w-full lg:w-1/2">
            <div className="relative w-full aspect-[4/5] bg-[#f4f4f4] flex items-center justify-center overflow-hidden">
              {/* Replace the content below with your actual image */}
              {/* <img src="/your-about-image.jpg" alt="Zelvido Store" className="object-cover w-full h-full" /> */}
              
              <div className="text-center text-gray-400 flex flex-col items-center">
                <ImageIcon size={64} className="mb-4 opacity-50" />
                <p className="text-sm font-bold uppercase tracking-widest">Brand Image</p>
              </div>
              
              {/* Decorative Element */}
              <div className="absolute top-0 left-0 w-full h-full border-[16px] border-white z-10 pointer-events-none mix-blend-overlay"></div>
            </div>
          </div>

          {/* Right: Text Content */}
          <div className="w-full lg:w-1/2 flex flex-col justify-center">
            <h2 className="text-3xl md:text-4xl font-extrabold text-black uppercase tracking-tight mb-6">
              Welcome to ZELVIDO
            </h2>
            <div className="space-y-6 text-gray-600 text-sm md:text-base leading-relaxed">
              <p>
                Founded by <strong>Yogendra Singh Rajput</strong>, ZELVIDO was created with a vision to provide durable and affordable clothing for every customer. We believe that good clothing is not just about fashion—it is about comfort, confidence, and long-lasting quality.
              </p>
              <p>
                We specialize in manufacturing and supplying high-quality apparel designed for everyday wear, streetwear, and active lifestyles. Our focus is on combining modern designs with strong materials to ensure every piece meets customer expectations.
              </p>
              <p>
                Our manufacturing unit is located in Delhi, where we maintain quality production standards and efficient manufacturing processes. Our head office and distribution center is located at:
                <br />
                <span className="block mt-2 font-medium text-black">
                  409 Agrawal Compound, Industrial Area,<br />
                  Indore – 452010, Madhya Pradesh, India
                </span>
              </p>
              <p>
                From manufacturing to distribution, we work with dedication to ensure timely delivery and consistent product quality across every order. As we continue to grow, our mission remains simple: To deliver reliable, stylish, and value-for-money clothing to customers across India. Thank you for being a part of the ZELVIDO journey.
              </p>
            </div>
          </div>

        </div>
      </div>

      {/* Core Values Section */}
      <div className="bg-black py-24 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-extrabold uppercase tracking-tight">
              Our Core Values
            </h2>
            <div className="w-12 h-[2px] bg-white mx-auto mt-6"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 text-center lg:text-left">
            {coreValues.map((value, index) => (
              <div key={index} className="flex flex-col items-center lg:items-start">
                <div className="w-14 h-14 bg-white text-black rounded-full flex items-center justify-center mb-6">
                  {value.icon}
                </div>
                <h3 className="text-lg font-bold uppercase tracking-wide mb-3">
                  {value.title}
                </h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  {value.description}
                </p>
              </div>
            ))}
          </div>

        </div>
      </div>

      {/* Join the Movement CTA */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 w-full text-center mt-24">
        <h2 className="text-3xl md:text-4xl font-extrabold text-black uppercase tracking-tight mb-4">
          Partner With Us
        </h2>
        <p className="text-gray-500 mb-10 max-w-2xl mx-auto">
          Experience the ZELVIDO difference. Whether you're shopping for yourself or looking for a reliable wholesale partner, we are ready to deliver.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link 
            href="/collections" 
            className="w-full sm:w-auto bg-black text-white text-[11px] font-bold uppercase tracking-widest py-4 px-10 hover:bg-gray-800 transition-colors"
          >
            Shop Collections
          </Link>
          <Link 
            href="/contact" 
            className="group w-full sm:w-auto flex items-center justify-center gap-2 bg-transparent text-black border border-black text-[11px] font-bold uppercase tracking-widest py-4 px-10 hover:bg-black hover:text-white transition-colors"
          >
            Contact For Bulk
            <ArrowRight size={14} strokeWidth={2.5} className="transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>

    </div>
  );
}