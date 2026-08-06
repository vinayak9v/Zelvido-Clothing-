'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useParams } from 'next/navigation';
import { useSelector, useDispatch } from 'react-redux'; 
import { addToCart } from '../../../../redux/cartSlice'; 
import { ShoppingCart, ChevronDown, Loader2, Check } from 'lucide-react';
import Navbar from '../../../components/components/Navbar';
import Footer from '../../../components/components/Footer';

export default function CategoryPage() {
  const params = useParams();
  const categoryId = params?.id; 

  // --- API STATE ---
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const dispatch = useDispatch();
  const cartItems = useSelector((state) => state.cart.items) || [];

  // --- FETCH API DATA ---
  useEffect(() => {
    if (!categoryId) return;

    const fetchProducts = async () => {
      setIsLoading(true);
      try {
        // Fetch Products by Category ID dynamically
        const prodRes = await fetch(`/api/categories/${categoryId}`);
        const prodResult = await prodRes.json();
        
        let fetchedProd = [];
        if (prodResult?.success && Array.isArray(prodResult?.data)) {
          fetchedProd = prodResult.data;
        } else if (Array.isArray(prodResult)) {
          fetchedProd = prodResult;
        }

        setProducts(fetchedProd);

      } catch (error) {
        console.error('Error fetching category products:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, [categoryId]);

  const handleAddToCart = (e, product, primaryImg) => {
    e.preventDefault(); 
    
    const colorVal = product.colors && product.colors.length > 0 
        ? (typeof product.colors[0] === 'object' ? product.colors[0].color : product.colors[0]) 
        : null;
        
    const sizeVal = product.sizes && product.sizes.length > 0 
        ? (typeof product.sizes[0] === 'object' ? product.sizes[0].size : product.sizes[0]) 
        : null;

    dispatch(addToCart({
      id: product.id || product._id,
      name: product.name,
      price: product.discountPrice ? parseFloat(product.discountPrice) : parseFloat(product.price),
      image: primaryImg,
      quantity: 1,
      size: sizeVal, 
      color: colorVal
    }));
  };

  return (
    <div>
      <Navbar/>
    <div className="min-h-screen bg-white font-sans text-black pb-10 md:pb-20">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-8">
        
        {/* ========================================== */}
        {/* FULL WIDTH CONTENT: PRODUCT GRID           */}
        {/* ========================================== */}
        <div className="w-full">
            
          {/* Top Bar - Sort & Results Count */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 md:mb-8 gap-4 border-b border-gray-100 pb-4">
            <p className="text-xs md:text-sm text-gray-500">
              {isLoading ? 'Loading products...' : `Showing ${products.length} results`}
            </p>
            <div className="relative w-full sm:w-auto">
              <select className="w-full sm:w-auto appearance-none border border-gray-300 text-[10px] sm:text-xs font-bold uppercase tracking-widest py-2.5 sm:py-3 pl-3 sm:pl-4 pr-10 bg-white cursor-pointer hover:border-black transition-colors outline-none rounded-none">
                <option>SORT BY: NEWEST</option>
                <option>PRICE: LOW TO HIGH</option>
                <option>PRICE: HIGH TO LOW</option>
                <option>BEST SELLERS</option>
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500" />
            </div>
          </div>

          {/* Product Grid & Loader */}
          {isLoading ? (
            <div className="flex justify-center items-center py-20 md:py-32">
              <Loader2 size={32} className="animate-spin text-gray-400 md:w-10 md:h-10" />
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col justify-center items-center py-20 md:py-32 text-gray-500 gap-4">
              <p className="text-sm text-center">No products found in this category.</p>
              <Link href="/shop" className="px-6 py-2.5 bg-black text-white text-[10px] sm:text-xs font-bold uppercase">
                Back to Shop
              </Link>
            </div>
          ) : (
            // Full width layout: 2 items on mobile, scaling up to 5 on large desktops
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-6 gap-y-8 sm:gap-y-10">
              {products.map((product, index) => {
                const pId = product.id || product._id;

                const primaryImg = product.images?.[0]?.imageUrl || 'https://placehold.co/600x600/eeeeee/31343c?text=No+Image';
                const secondaryImg = product.images?.[1]?.imageUrl || primaryImg;
                const isAboveFold = index < 10;

                const isInCart = cartItems.some((item) => item.id === pId);
                const categoryName = product.categoryName || product.category?.name;

                return (
                  <div key={pId} className="group flex flex-col h-full">
                    
                    {/* Product Image Link Container */}
                    <Link 
                      href={`/product/${pId}`}
                      className="relative w-full aspect-square bg-[#f6f6f6] mb-3 sm:mb-4 overflow-hidden flex items-center justify-center p-2 sm:p-4 block"
                    >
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
                    
                    {product.colors && product.colors.length > 0 && (
                      <div className="flex gap-1 sm:gap-1.5 mb-3 sm:mb-4 px-1">
                        {product.colors.map((colorObj, idx) => {
                          const colorCode = typeof colorObj === 'object' ? colorObj.color : colorObj;
                          return (
                            <div 
                              key={idx} 
                              style={{ backgroundColor: colorCode }}
                              className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 rounded-full border border-gray-300"
                              title={colorCode}
                            />
                          );
                        })}
                      </div>
                    )}

                    <div className="flex items-center gap-1.5 sm:gap-2 mt-auto">
                      {isInCart ? (
                        <Link 
                          href="/cart" 
                          className="w-full bg-green-600 text-white text-[9px] sm:text-[10px] font-black uppercase tracking-widest py-2.5 sm:py-3 text-center flex items-center justify-center gap-1 sm:gap-2 hover:bg-green-700 transition-colors"
                        >
                          <Check size={12} strokeWidth={3} className="sm:w-3.5 sm:h-3.5" /> IN CART
                        </Link>
                      ) : (
                        <>
                          <Link 
                            href={`/product/${pId}`}
                            className="flex-1 bg-black text-white text-[9px] sm:text-[10px] font-bold uppercase tracking-widest py-2.5 sm:py-3 text-center hover:bg-gray-800 transition-colors"
                          >
                            DETAILS
                          </Link>
                          <button 
                            onClick={(e) => handleAddToCart(e, product, primaryImg)}
                            className="bg-black text-white p-2 sm:p-3 hover:bg-gray-800 transition-colors flex items-center justify-center shrink-0" 
                            aria-label="Add to Cart"
                          >
                            <ShoppingCart size={14} strokeWidth={2} className="sm:w-4 sm:h-4" />
                          </button>
                        </>
                      )}
                    </div>

                  </div>
                );
              })}
            </div>
          )}

        </div>
      </div>
    </div>
    <Footer/>
    </div>
  );
}