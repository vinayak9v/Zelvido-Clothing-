'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSelector, useDispatch } from 'react-redux';
import { addToCart } from '../../../../redux/cartSlice';
import { ShoppingCart, ChevronDown, Layers, CloudRain, ShieldCheck, Truck, Loader2, Check } from 'lucide-react';

const SORT_OPTIONS = [
  { value: 'newest', label: 'SORT BY: NEWEST' },
  { value: 'price_asc', label: 'PRICE: LOW TO HIGH' },
  { value: 'price_desc', label: 'PRICE: HIGH TO LOW' },
  { value: 'bestsellers', label: 'BEST SELLERS' },
];

const PAGE_SIZE = 10;

export default function ShopPage() {
  // --- API STATE ---
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // --- PAGINATION STATE ---
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isPaginating, setIsPaginating] = useState(false);

  // --- SORT STATE ---
  const [sortBy, setSortBy] = useState('newest');

  const dispatch = useDispatch();
  const cartItems = useSelector((state) => state.cart.items) || [];

  // --- FETCH API DATA ---
  useEffect(() => {
    const fetchProducts = async () => {
      if (page === 1) setIsLoading(true);
      else setIsPaginating(true);

      try {
        const prodRes = await fetch(`/api/products?page=${page}&limit=${PAGE_SIZE}&sort=${sortBy}`);
        const prodResult = await prodRes.json();

        const fetchedProd = prodResult?.data?.data || [];
        const totalCount = prodResult?.data?.meta?.total ?? 0;

        setProducts(fetchedProd);
        setTotalPages(Math.max(1, Math.ceil(totalCount / PAGE_SIZE)));

      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setIsLoading(false);
        setIsPaginating(false);
      }
    };

    fetchProducts();
  }, [page, sortBy]);

  const handleSortChange = (e) => {
    setSortBy(e.target.value);
    setPage(1);
  };

  const handleAddToCart = (e, product, primaryImg) => {
    e.preventDefault(); 
    
    const colorVal = typeof product.colors?.[0] === 'object' ? product.colors[0].color : product.colors?.[0];
    const sizeVal = typeof product.sizes?.[0] === 'object' ? product.sizes[0].size : product.sizes?.[0];

    dispatch(addToCart({
      id: product.id || product._id,
      name: product.name,
      price: product.discountPrice ? parseFloat(product.discountPrice) : parseFloat(product.price),
      image: primaryImg,
      quantity: 1,
      size: sizeVal || null, 
      color: colorVal || null
    }));
  };

  const handleNextPage = () => {
    if (page < totalPages) setPage(prev => prev + 1);
  };

  const handlePrevPage = () => {
    if (page > 1) setPage(prev => prev - 1);
  };

  // --- Helper logic to generate page numbers (1, 2, 3...) ---
  const getPageNumbers = () => {
    const pages = [];
    const maxPagesToShow = 5; 

    if (totalPages <= maxPagesToShow) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      let startPage = Math.max(1, page - 2);
      let endPage = Math.min(totalPages, page + 2);

      if (page <= 3) endPage = maxPagesToShow;
      if (page >= totalPages - 2) startPage = totalPages - maxPagesToShow + 1;

      for (let i = startPage; i <= endPage; i++) {
        pages.push(i);
      }
    }
    return pages;
  };

  return (
    <div className="min-h-screen bg-white font-sans text-black pb-10 md:pb-20">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-8">
        
        <div className="w-full">
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 md:mb-8 gap-4 border-b border-gray-100 pb-4">
            <p className="text-xs sm:text-sm text-gray-500">
              {isLoading ? 'Loading products...' : `Showing results (Page ${page})`}
            </p>
            <div className="relative w-full sm:w-auto">
              <select
                value={sortBy}
                onChange={handleSortChange}
                disabled={isPaginating || isLoading}
                className="w-full sm:w-auto appearance-none border border-gray-300 text-[10px] sm:text-xs font-bold uppercase tracking-widest py-3 pl-4 pr-10 bg-white cursor-pointer hover:border-black transition-colors outline-none rounded-none disabled:opacity-50"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500" />
            </div>
          </div>

          {isLoading ? (
            <div className="flex justify-center items-center py-32">
              <Loader2 size={40} className="animate-spin text-gray-400" />
            </div>
          ) : products.length === 0 ? (
            <div className="flex justify-center items-center py-32 text-gray-500">
              No products found.
            </div>
          ) : (
            <>
              <div className={`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-6 gap-y-8 sm:gap-y-10 transition-opacity duration-300 ${isPaginating ? 'opacity-50' : 'opacity-100'}`}>
                {products.map((product, index) => {
                  const pId = product.id || product._id;

                  const primaryImg = product.image ||
                                     (typeof product.images?.[0] === 'string' ? product.images[0] : product.images?.[0]?.imageUrl) ||
                                     'https://placehold.co/600x600/eeeeee/31343c?text=No+Image';

                  const secondaryImg = (typeof product.images?.[1] === 'string' ? product.images[1] : product.images?.[1]?.imageUrl) || primaryImg;
                  const isInCart = cartItems.some((item) => item.id === pId);
                  const categoryName = product.categoryName || product.category?.name;
                  const isAboveFold = index < 10;

                  return (
                    <div key={pId} className="group flex flex-col h-full">
                      <Link href={`/product/${pId}`} className="relative w-full aspect-square bg-[#f6f6f6] mb-3 sm:mb-4 overflow-hidden flex items-center justify-center p-2 sm:p-4 block">
                        <Image
                          src={primaryImg}
                          alt={product.name}
                          fill
                          quality={70}
                          priority={isAboveFold}
                          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, (max-width: 1280px) 25vw, 20vw"
                          className="object-contain p-1 sm:p-2 mix-blend-multiply transition-all duration-700 ease-in-out group-hover:opacity-0 group-hover:scale-110 z-10"
                        />
                        <Image
                          src={secondaryImg}
                          alt={`${product.name} Alternate`}
                          fill
                          quality={70}
                          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, (max-width: 1280px) 25vw, 20vw"
                          className="object-contain p-1 sm:p-2 mix-blend-multiply transition-all duration-700 ease-in-out opacity-0 group-hover:opacity-100 group-hover:scale-110 z-0"
                        />
                        {categoryName && (
                          <span className="absolute top-2 left-2 sm:top-3 sm:left-3 bg-black text-white text-[8px] sm:text-[9px] font-bold px-1.5 py-0.5 sm:px-2 sm:py-1 uppercase tracking-wider z-20">
                            {categoryName}
                          </span>
                        )}
                      </Link>

                      <Link href={`/product/${pId}`} className="block hover:opacity-80 transition-opacity px-1">
                        <h3 className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider mb-1 text-gray-900 line-clamp-1">
                          {product.name}
                        </h3>
                      </Link>
                      
                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-2 sm:mb-3 px-1">
                        <p className="text-xs sm:text-sm font-black">
                          ₹{product.discountPrice ? product.discountPrice : product.price}
                        </p>
                        {product.discountPrice && (
                          <p className="text-[9px] sm:text-[11px] text-gray-400 font-semibold line-through">
                            ₹{product.price}
                          </p>
                        )}
                      </div>
                      
                      <div className="flex gap-1 mb-3 sm:mb-4 px-1">
                        {product.colors && product.colors.map((colorObj, idx) => {
                          const colorCode = typeof colorObj === 'object' ? colorObj.color : colorObj;
                          return (
                            <div key={idx} style={{ backgroundColor: colorCode }} className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 rounded-full border border-gray-300" title={colorCode} />
                          );
                        })}
                      </div>

                      <div className="flex items-center gap-1 sm:gap-2 mt-auto">
                        {isInCart ? (
                          <Link href="/cart" className="w-full bg-green-600 text-white text-[9px] sm:text-[10px] font-black uppercase tracking-widest py-2.5 sm:py-3 text-center flex items-center justify-center gap-1 sm:gap-2 hover:bg-green-700 transition-colors">
                            <Check size={12} strokeWidth={3} className="sm:w-[14px] sm:h-[14px]" /> IN CART
                          </Link>
                        ) : (
                          <>
                            <Link href={`/product/${pId}`} className="flex-1 bg-black text-white text-[9px] sm:text-[10px] font-bold uppercase tracking-widest py-2.5 sm:py-3 text-center hover:bg-gray-800 transition-colors">
                              DETAILS
                            </Link>
                            <button onClick={(e) => handleAddToCart(e, product, primaryImg)} className="bg-black text-white p-2 sm:p-3 hover:bg-gray-800 transition-colors flex items-center justify-center shrink-0" aria-label="Add to Cart">
                              <ShoppingCart size={14} strokeWidth={2} className="sm:w-[16px] sm:h-[16px]" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Numbered Pagination Controls - ALWAYS VISIBLE NOW */}
              <div className="flex flex-wrap justify-center items-center gap-2 sm:gap-3 mt-12 mb-4">
                
                {/* Prev Button */}
                <button 
                  onClick={handlePrevPage} 
                  disabled={page === 1 || isPaginating}
                  className="px-3 py-2 sm:px-4 sm:py-2.5 bg-[#f7f7f7] hover:bg-[#ececec] text-black text-[10px] sm:text-xs font-bold uppercase tracking-widest disabled:opacity-50 disabled:cursor-not-allowed transition-all rounded-sm"
                >
                  Prev
                </button>

                {/* Dynamic Number Buttons */}
                <div className="flex items-center gap-1 sm:gap-2">
                  {page > 3 && totalPages > 5 && (
                    <>
                      <button onClick={() => setPage(1)} disabled={isPaginating} className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center text-[10px] sm:text-xs font-bold bg-[#f7f7f7] hover:bg-[#ececec] text-black transition-all rounded-sm">1</button>
                      <span className="text-gray-400 font-bold">...</span>
                    </>
                  )}

                  {getPageNumbers().map((pageNum) => (
                    <button 
                      key={pageNum}
                      onClick={() => setPage(pageNum)}
                      disabled={isPaginating || page === pageNum}
                      className={`w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center text-[10px] sm:text-xs font-bold transition-all rounded-sm ${
                        page === pageNum 
                          ? 'bg-black text-white' 
                          : 'bg-[#f7f7f7] hover:bg-[#ececec] text-black disabled:opacity-50'
                      }`}
                    >
                      {pageNum}
                    </button>
                  ))}

                  {page < totalPages - 2 && totalPages > 5 && (
                    <>
                      <span className="text-gray-400 font-bold">...</span>
                      <button onClick={() => setPage(totalPages)} disabled={isPaginating} className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center text-[10px] sm:text-xs font-bold bg-[#f7f7f7] hover:bg-[#ececec] text-black transition-all rounded-sm">
                        {totalPages}
                      </button>
                    </>
                  )}
                </div>

                {/* Next Button */}
                <button 
                  onClick={handleNextPage} 
                  disabled={page === totalPages || isPaginating}
                  className="px-3 py-2 sm:px-4 sm:py-2.5 bg-black hover:bg-gray-800 text-white text-[10px] sm:text-xs font-bold uppercase tracking-widest disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center min-w-[70px] rounded-sm"
                >
                  {isPaginating ? <Loader2 className="animate-spin w-3.5 h-3.5" /> : 'Next'}
                </button>
                
              </div>
            </>
          )}

        </div>

        {/* BOTTOM TRUST BADGES (Kept Same) */}
        <div className="mt-12 sm:mt-20 border border-gray-200 bg-white grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-gray-200">
          <div className="p-6 sm:p-8 flex items-start gap-3 sm:gap-4">
            <Layers className="text-black shrink-0 w-6 h-6 sm:w-7 sm:h-7" strokeWidth={1.5} />
            <div>
              <h4 className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider mb-1">Premium Quality</h4>
              <p className="text-[10px] sm:text-[11px] text-gray-500 leading-relaxed">High grade raw materials<br className="hidden sm:block"/>for maximum durability.</p>
            </div>
          </div>
          <div className="p-6 sm:p-8 flex items-start gap-3 sm:gap-4">
            <CloudRain className="text-black shrink-0 w-6 h-6 sm:w-7 sm:h-7" strokeWidth={1.5} />
            <div>
              <h4 className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider mb-1">Easy Returns</h4>
              <p className="text-[10px] sm:text-[11px] text-gray-500 leading-relaxed">Simple returns process<br className="hidden sm:block"/>within 7 days.</p>
            </div>
          </div>
          <div className="p-6 sm:p-8 flex items-start gap-3 sm:gap-4">
            <ShieldCheck className="text-black shrink-0 w-6 h-6 sm:w-7 sm:h-7" strokeWidth={1.5} />
            <div>
              <h4 className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider mb-1">Secure Payment</h4>
              <p className="text-[10px] sm:text-[11px] text-gray-500 leading-relaxed">100% secure payments<br className="hidden sm:block"/>secured by Razorpay.</p>
            </div>
          </div>
          <div className="p-6 sm:p-8 flex items-start gap-3 sm:gap-4">
            <Truck className="text-black shrink-0 w-6 h-6 sm:w-7 sm:h-7" strokeWidth={1.5} />
            <div>
              <h4 className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider mb-1">Free Shipping</h4>
              <p className="text-[10px] sm:text-[11px] text-gray-500 leading-relaxed">Free delivery on all orders<br className="hidden sm:block"/>above ₹999.</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}