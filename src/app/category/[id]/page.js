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
        const prodRes = await fetch(`/api/zelvido/categories/${categoryId}`);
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
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 md:gap-8">
              {products.map((product, index) => {
                const pId = product.id || product._id;

                const primaryImg = product.images?.[0]?.imageUrl || 'https://placehold.co/600x600/eeeeee/31343c?text=No+Image';
                const secondaryImg = product.images?.[1]?.imageUrl || primaryImg;
                const isAboveFold = index < 10;

                const isInCart = cartItems.some((item) => item.id === pId);
                const categoryName = product.categoryName || product.category?.name;

                return (
                  <div key={pId} className="flex flex-col group">
                    <div className="bg-[#f7f7f7] relative w-full aspect-square mb-4 overflow-hidden transition-colors duration-300 hover:bg-[#ececec]">
                      {categoryName && (
                        <div className="absolute top-2 left-2 md:top-4 md:left-4 bg-black text-[#ffb84d] text-[9px] md:text-[10px] font-bold px-2 py-1 uppercase tracking-wider z-20 pointer-events-none">
                          {categoryName}
                        </div>
                      )}

                      <Link href={`/product/${pId}`} className="relative w-full h-full block">
                        <Image
                          src={primaryImg}
                          alt={product.name}
                          fill
                          quality={70}
                          priority={isAboveFold}
                          className="object-cover transition-all duration-700 ease-in-out group-hover:opacity-0 group-hover:scale-105 z-10"
                          sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                        />
                        <Image
                          src={secondaryImg}
                          alt={`${product.name} Alternate`}
                          fill
                          quality={70}
                          className="object-cover transition-all duration-700 ease-in-out opacity-0 group-hover:opacity-100 group-hover:scale-105 absolute inset-0 z-0"
                          sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                        />
                      </Link>
                    </div>

                    <div className="flex flex-col px-1">
                      <Link href={`/product/${pId}`}>
                        <h3 className="text-[13px] md:text-[15px] font-extrabold text-[#111827] uppercase tracking-wide mb-1.5 line-clamp-1 group-hover:opacity-80 transition-opacity">
                          {product.name}
                        </h3>
                      </Link>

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

                      <div className="flex items-stretch gap-2 mt-auto">
                        {isInCart ? (
                          <Link
                            href="/cart"
                            className="flex-1 bg-green-600 text-white text-[10px] md:text-[12px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 hover:bg-green-700 transition-colors py-2.5 md:py-3 active:scale-[0.98]"
                          >
                            <Check size={14} strokeWidth={3} /> IN CART
                          </Link>
                        ) : (
                          <>
                            <Link
                              href={`/product/${pId}`}
                              className="flex-1 bg-black text-white text-[10px] md:text-[12px] font-bold uppercase tracking-widest flex items-center justify-center hover:bg-gray-800 transition-colors py-2.5 md:py-3 active:scale-[0.98]"
                            >
                              View Details
                            </Link>
                            <button
                              onClick={(e) => handleAddToCart(e, product, primaryImg)}
                              className="bg-black text-white px-3 md:px-4 flex items-center justify-center hover:bg-gray-800 transition-colors active:scale-[0.98]"
                              aria-label="Add to cart"
                            >
                              <ShoppingCart className="w-4 h-4 md:w-5 md:h-5" strokeWidth={2} />
                            </button>
                          </>
                        )}
                      </div>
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