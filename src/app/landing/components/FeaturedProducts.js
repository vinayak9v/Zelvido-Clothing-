'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useDispatch } from 'react-redux';
import { addToCart } from '../../../../redux/cartSlice'; // Path check kar lena
import { ShoppingCart, ChevronRight, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast'; // Optional

export default function FeaturedProducts() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Pagination States
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isPaginating, setIsPaginating] = useState(false);
  
  const dispatch = useDispatch();

  useEffect(() => {
    const fetchFeaturedProducts = async () => {
      // Agar pehli baar load ho raha hai toh main loader dikhayein
      if (page === 1) setIsLoading(true);
      // Agar page change ho raha hai toh chhota loader dikhayein
      else setIsPaginating(true);

      try {
        const response = await fetch(`/api/products?page=${page}&limit=8&sort=newest`);
        const result = await response.json();

        if (result.success && result.data && result.data.data) {
          setProducts(result.data.data);

          const totalItems = result.data.meta?.total ?? 0;
          setTotalPages(Math.max(1, Math.ceil(totalItems / 8)));
        }
      } catch (error) {
        console.error('Error fetching featured products:', error);
      } finally {
        setIsLoading(false);
        setIsPaginating(false);
      }
    };

    fetchFeaturedProducts();
  }, [page]); // Jab bhi 'page' change hoga, yeh effect dobara run hoga

  const handleAddToCart = (e, product, primaryImage) => {
    e.preventDefault();
    
    const cartItem = {
      id: product.id,
      name: product.name,
      price: product.discountPrice ? parseFloat(product.discountPrice) : parseFloat(product.price),
      image: primaryImage,
      quantity: 1,
    };

    dispatch(addToCart(cartItem));
    toast.success(`${product.name} added to cart!`);
  };

  const handleNextPage = () => {
    if (page < totalPages) setPage(prev => prev + 1);
  };

  const handlePrevPage = () => {
    if (page > 1) setPage(prev => prev - 1);
  };

  return (
    <section className="w-full bg-white py-12 md:py-10 font-sans relative">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Section */}
        <div className="relative flex flex-col items-center justify-center mb-8 md:mb-12">
          <div className="text-center">
            <p className="text-[10px] md:text-xs font-bold tracking-widest text-gray-500 uppercase mb-2 md:mb-3">
              Featured Products
            </p>
            <h2 className="text-2xl md:text-4xl font-black text-black uppercase tracking-tight">
              New Arrivals
            </h2>
            <div className="w-8 md:w-10 h-[2px] md:h-[3px] bg-black mx-auto mt-3 md:mt-5"></div>
          </div>
          
          <Link 
            href="/shop" 
            className="mt-5 md:mt-0 md:absolute md:right-0 md:bottom-2 flex items-center text-[10px] md:text-[11px] font-extrabold uppercase tracking-widest text-gray-600 hover:text-black transition-colors"
          >
            VIEW ALL <ChevronRight size={16} strokeWidth={2.5} className="ml-1" />
          </Link>
        </div>

        {/* Loading State */}
        {isLoading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="animate-spin text-gray-400" size={40} />
          </div>
        ) : (
          <>
            {/* Products Grid */}
            <div className={`grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 md:gap-8 transition-opacity duration-300 ${isPaginating ? 'opacity-50' : 'opacity-100'}`}>
              {products.map((product, index) => {
                const img0 = product.images?.[0];
                const img1 = product.images?.[1];
                const primaryImage = (typeof img0 === 'string' ? img0 : img0?.imageUrl) || product.image || '/placeholder.png';
                const hoverImage = (typeof img1 === 'string' ? img1 : img1?.imageUrl) || primaryImage;
                const isAboveFold = index < 4;

                return (
                  <div key={product.id} className="flex flex-col group">
                    {/* Gray Image Container */}
                   {/* Gray Image Container */}
{/* Gray Image Container */}
<div className="bg-[#f7f7f7] relative w-full aspect-square mb-4 overflow-hidden transition-colors duration-300 hover:bg-[#ececec]">

  {/* Category Name Badge */}
  {product.categoryName && (
    <div className="absolute top-2 left-2 md:top-4 md:left-4 bg-black text-[#ffb84d] text-[9px] md:text-[10px] font-bold px-2 py-1 uppercase tracking-wider z-20 pointer-events-none">
      {product.categoryName}
    </div>
  )}

  {/* Product Images */}
  <Link href={`/product/${product.id}`} className="relative w-full h-full block">
    <Image
      src={primaryImage}
      alt={product.name}
      fill
      quality={70}
      // UPDATE: Removed padding (p-3) and used object-cover
      className="object-cover transition-all duration-700 ease-in-out group-hover:opacity-0 group-hover:scale-105 z-10"
      sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
      priority={isAboveFold}
    />
    <Image
      src={hoverImage}
      alt={`${product.name} alternate view`}
      fill
      quality={70}
      // UPDATE: Removed padding (p-3) and used object-cover
      className="object-cover transition-all duration-700 ease-in-out opacity-0 group-hover:opacity-100 group-hover:scale-105 absolute inset-0 z-0"
      sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
    />
  </Link>
</div>

                    {/* Product Details */}
                    <div className="flex flex-col px-1">
                      <Link href={`/product/${product.id}`}>
                        <h3 className="text-[13px] md:text-[15px] font-extrabold text-[#111827] uppercase tracking-wide mb-1.5 line-clamp-1 group-hover:opacity-80 transition-opacity">
                          {product.name}
                        </h3>
                      </Link>

                      {/* Pricing */}
                      <div className="flex items-center gap-2 mb-4">
                        <p className="text-[15px] md:text-[18px] font-black text-black">
                          ₹{product.discountPrice ? parseFloat(product.discountPrice).toFixed(2) : parseFloat(product.price).toFixed(2)}
                        </p>
                        {product.discountPrice && (
                          <p className="text-[11px] md:text-[13px] text-[#9095a0] font-bold line-through">
                            ₹{parseFloat(product.price).toFixed(2)}
                          </p>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-stretch gap-2 mt-auto">
                        <Link 
                          href={`/product/${product.id}`}
                          className="flex-1 bg-black text-white text-[10px] md:text-[12px] font-bold uppercase tracking-widest flex items-center justify-center hover:bg-gray-800 transition-colors py-2.5 md:py-3 active:scale-[0.98]"
                        >
                          View Details
                        </Link>
                        
                        <button 
                          className="bg-black text-white px-3 md:px-4 flex items-center justify-center hover:bg-gray-800 transition-colors active:scale-[0.98]"
                          aria-label="Add to cart"
                          onClick={(e) => handleAddToCart(e, product, primaryImage)}
                        >
                          <ShoppingCart className="w-4 h-4 md:w-5 md:h-5" strokeWidth={2} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-4 mt-12">
                <button 
                  onClick={handlePrevPage} 
                  disabled={page === 1 || isPaginating}
                  className="px-4 py-2 md:px-6 md:py-3 bg-[#f7f7f7] hover:bg-[#ececec] text-black text-[10px] md:text-xs font-bold uppercase tracking-widest disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  Previous
                </button>
                <span className="text-xs md:text-sm font-bold text-gray-500 uppercase tracking-widest">
                  Page {page} of {totalPages}
                </span>
                <button 
                  onClick={handleNextPage} 
                  disabled={page === totalPages || isPaginating}
                  className="px-4 py-2 md:px-6 md:py-3 bg-black hover:bg-gray-800 text-white text-[10px] md:text-xs font-bold uppercase tracking-widest disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  {isPaginating ? <Loader2 className="animate-spin w-4 h-4 mx-2" /> : 'Next'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}