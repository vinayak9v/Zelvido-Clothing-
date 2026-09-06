import { Layers, CloudRain, Shield, Leaf } from 'lucide-react';

export default function FeaturesBanner() {
  const features = [
    {
      id: 1,
      icon: Layers,
      title: "PREMIUM QUALITY",
      description: "Carefully crafted with high quality materials.",
    },
    {
      id: 2,
      icon: CloudRain, 
      title: "MAXIMUM COMFORT",
      description: "Designed for all-day comfort and style.",
    },
    {
      id: 3,
      icon: Shield,
      title: "DURABLE & RELIABLE",
      description: "Built to last. Made for everyday wear.",
    },
    {
      id: 4,
      icon: Leaf,
      title: "SUSTAINABLE",
      description: "We care for planet as much as you do.",
    },
  ];

  return (
    <section className="w-full bg-white py-4 md:py-12 border-b border-gray-100 font-sans">
      <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8">
        
        {/* Hamesha 4 columns (1 Row) rahenge grid-cols-4 ki wajah se */}
        <div className="grid grid-cols-4 divide-x divide-gray-100 md:divide-gray-200">
          
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div 
                key={feature.id} 
                className="flex flex-col md:flex-row items-center md:items-start text-center md:text-left gap-1.5 md:gap-4 p-1.5 sm:p-3 md:p-6 lg:px-8"
              >
                {/* Icon - Mobile par chota (w-5 h-5), PC par bada (w-8 h-8) */}
                <Icon 
                  className="w-5 h-5 md:w-8 md:h-8 text-black shrink-0" 
                  strokeWidth={1.5} 
                />
                
                {/* Text Content */}
                <div className="w-full flex flex-col items-center md:items-start">
                  
                  {/* Title */}
                  <h3 className="text-[7.5px] sm:text-[10px] md:text-[13px] font-bold text-black uppercase tracking-tighter md:tracking-wider mb-0.5 md:mb-1.5 leading-tight">
                    {feature.title}
                  </h3>
                  
                  {/* Description - Mobile par line-clamp aur tiny text */}
                  <p className="text-[6.5px] sm:text-[9px] md:text-sm text-gray-500 leading-tight md:leading-relaxed md:pr-4 line-clamp-2 md:line-clamp-none">
                    {feature.description}
                  </p>
                  
                </div>
              </div>
            );
          })}

        </div>
      </div>
    </section>
  );
}