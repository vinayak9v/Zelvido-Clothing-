'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useParams, useRouter, useSearchParams } from 'next/navigation'; // Added useSearchParams
import { useDispatch, useSelector } from 'react-redux'; 
import { addToCart } from '../../../../redux/cartSlice'; 
import { 
  Star, Heart, ShoppingCart, Zap, Maximize2, 
  Truck, RefreshCcw, ShieldCheck,
  Award, PackageOpen, Check, MapPin
} from 'lucide-react';
import Navbar from '../../../components/components/Navbar';
import Footer from '../../../components/components/Footer';
import { EMPTY_GUEST_INFO, isGuestInfoComplete, GuestCheckoutModal } from '../../../components/components/GuestCheckoutForm';

export default function ProductPage() {
  const params = useParams(); 
  const productId = params?.id; 
  const router = useRouter();
  const searchParams = useSearchParams(); // Added for verification fallback
  
  const dispatch = useDispatch();
  const cartItems = useSelector((state) => state.cart.items) || [];

  const [productData, setProductData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [activeImage, setActiveImage] = useState(0);
  const [activeSize, setActiveSize] = useState(null);
  const [activeColor, setActiveColor] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('DESCRIPTION');

  const [token, setToken] = useState('');
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [guestInfo, setGuestInfo] = useState(EMPTY_GUEST_INFO);
  const [showGuestModal, setShowGuestModal] = useState(false);
  const [pendingAction, setPendingAction] = useState(null); // 'cashfree' | 'cod'

  // Checkout States
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [isCodLoading, setIsCodLoading] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState(null);

  const API_BASE = '/api/user';

  // --- FETCH PRODUCT DATA ---
  useEffect(() => {
    if (!productId) return;

    const fetchProduct = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/admin/products/${productId}`);
        const json = await res.json();

        if (json.success) {
          setProductData(json.data);
          if (json.data.sizes?.length > 0) {
            setActiveSize(json.data.sizes[0]);
          }
        } else {
          setError("Product not found");
        }
      } catch (err) {
        console.error("Error fetching product data:", err);
        setError("Failed to load product.");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [productId]); 

  // --- FETCH USER ADDRESSES ---
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    if (storedToken) {
      setToken(storedToken);
      fetchAddresses(storedToken);
    }
  }, []);

  const fetchAddresses = async (authToken) => {
    try {
      const res = await fetch(`${API_BASE}/addresses`, {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      const data = await res.json();
      const fetchedAddresses = data.data || data || [];
      
      setAddresses(fetchedAddresses);
      if (fetchedAddresses.length > 0) {
        const defaultAddr = fetchedAddresses.find(a => a.isDefault);
        setSelectedAddressId(defaultAddr ? defaultAddr.id : fetchedAddresses[0].id);
      }
    } catch (error) {
      console.error('Failed to fetch addresses:', error);
    }
  };

  // --- VERIFY CASHFREE PAYMENT (Fallback for Redirection) ---
  useEffect(() => {
    const orderId = searchParams.get('order_id');

    if (orderId) {
      setPaymentStatus('verifying');
      verifyPayment(orderId);
    }
  }, [searchParams]);

  const verifyPayment = async (orderId) => {
    try {
      const res = await fetch(`/api/payment/verify-payment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ order_id: orderId })
      });
      
      const data = await res.json();
      
      if (data.success && data.data.is_paid) {
        setPaymentStatus('success');
      } else {
        setPaymentStatus('failed');
      }
    } catch (error) {
      console.error('Verification failed:', error);
      setPaymentStatus('failed');
    }
  };

  // --- HANDLE ADD TO CART ---
  const handleAddToCart = () => {
    if (!productData) return;
    
    dispatch(addToCart({
      id: productData.id,
      name: productData.name,
      price: productData.discountPrice ? parseFloat(productData.discountPrice) : parseFloat(productData.price),
      image: productData.images?.[0] || '/placeholder.png',
      quantity: quantity, 
      size: activeSize,
      color: productData.colors?.[activeColor] || null
    }));
  };

  // --- HANDLE CASHFREE CHECKOUT (MODAL) ---
  const handleBuyNow = async () => {
    if (token) {
      if (!selectedAddressId) {
        alert("Please select a delivery address or add one in your profile.");
        return;
      }
    } else if (!isGuestInfoComplete(guestInfo)) {
      alert("Please fill your name, phone and complete delivery address.");
      return;
    }

    setIsCheckingOut(true);
    try {
      const currentPrice = productData.discountPrice ? parseFloat(productData.discountPrice) : parseFloat(productData.price);

      const singleItemPayload = [{
        productId: Number(productData.id),
        quantity: Number(quantity),
        price: currentPrice, // Cashfree requires price
        size: activeSize?.toString() || "",
        color: typeof productData.colors?.[activeColor] === 'object' ? productData.colors[activeColor].color : (productData.colors?.[activeColor] || "")
      }];

      const res = await fetch(`/api/payment/create-order`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify(
          token
            ? { addressId: Number(selectedAddressId), items: singleItemPayload }
            : { guest: guestInfo, items: singleItemPayload }
        )
      });
      
      const responseText = await res.text();
      let response;
      try { response = JSON.parse(responseText); } catch (e) { throw new Error(`Status ${res.status}: Error parsing response.`); }

      if (!res.ok || !response.success) throw new Error(response.message || `Backend rejected the request`);

      const paymentData = response.data;

      // Try using Cashfree JS SDK Modal
      if (typeof window !== 'undefined' && window.Cashfree) {
        const cashfree = window.Cashfree({
          mode: process.env.NEXT_PUBLIC_CASHFREE_ENV === "TEST" ? "sandbox" : "production", // NEXT_PUBLIC_CASHFREE_ENV=TEST ho to sandbox, warna live
        });
        
        cashfree.checkout({
          paymentSessionId: paymentData.payment_session_id,
          redirectTarget: "_modal", 
        }).then((result) => {
          if (result.error) {
            console.error("Payment error or closed:", result.error);
            setPaymentStatus('failed');
          }
          if (result.paymentDetails) {
            console.log("Payment completed! Verifying locally...");
            setPaymentStatus('verifying');
            verifyPayment(paymentData.merchantOrderId); 
          }
        });
      } 
      // Fallback
      else if (paymentData.payment_link) {
        window.location.href = paymentData.payment_link; 
      } 
      else {
        alert("Order created, but could not initiate payment window.");
      }
      
    } catch (error) {
      console.error('Checkout failed:', error);
      alert(error.message || "Something went wrong during checkout.");
    } finally {
      setIsCheckingOut(false);
    }
  };

  // --- HANDLE COD CHECKOUT ---
  const handleCODCheckout = async () => {
    if (token) {
      if (!selectedAddressId) {
        alert("Please select a delivery address or add one in your profile.");
        return;
      }
    } else if (!isGuestInfoComplete(guestInfo)) {
      alert("Please fill your name, phone and complete delivery address.");
      return;
    }

    setIsCodLoading(true);
    setPaymentStatus(null);
    try {
      const currentPrice = productData.discountPrice ? parseFloat(productData.discountPrice) : parseFloat(productData.price);

      const singleItemPayload = [{
        productId: Number(productData.id),
        quantity: Number(quantity),
        price: currentPrice,
        size: activeSize?.toString() || "",
        color: typeof productData.colors?.[activeColor] === 'object' ? productData.colors[activeColor].color : (productData.colors?.[activeColor] || "")
      }];

      const res = await fetch(`/api/cod`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify(
          token
            ? { addressId: Number(selectedAddressId), items: singleItemPayload }
            : { guest: guestInfo, items: singleItemPayload }
        )
      });

      let data;
      const responseText = await res.text();
      try { data = JSON.parse(responseText); } catch (e) { throw new Error(`Status ${res.status}: Error parsing response.`); }

      if (!res.ok) throw new Error(data.message || `COD Order failed`);

      // Handle Success
      setPaymentStatus('cod_success');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      
    } catch (error) {
      console.error('COD Checkout failed:', error);
      alert(error.message || "Something went wrong during COD checkout.");
    } finally {
      setIsCodLoading(false);
    }
  };

  // --- CHECKOUT BUTTON CLICKS: login hai to direct proceed, warna guest modal khole ---
  const onPayButtonClick = () => {
    if (token) {
      handleBuyNow();
    } else {
      setPendingAction('cashfree');
      setShowGuestModal(true);
    }
  };

  const onCodButtonClick = () => {
    if (token) {
      handleCODCheckout();
    } else {
      setPendingAction('cod');
      setShowGuestModal(true);
    }
  };

  const handleGuestModalConfirm = () => {
    setShowGuestModal(false);
    if (pendingAction === 'cashfree') handleBuyNow();
    else if (pendingAction === 'cod') handleCODCheckout();
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center font-bold">Loading...</div>;
  if (error || !productData) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center font-bold gap-4 px-4 text-center">
        <h2 className="text-2xl text-red-500">Oops!</h2>
        <p>{error || "Product could not be loaded."}</p>
        <Link href="/" className="px-6 py-2 bg-black text-white text-sm">Go Back Home</Link>
      </div>
    );
  }

  const originalPrice = parseFloat(productData.price);
  const discountPrice = parseFloat(productData.discountPrice);
  const discountPercent = originalPrice > 0 ? Math.round(((originalPrice - discountPrice) / originalPrice) * 100) : 0;
  const isInCart = cartItems.some(item => item.id == productId);
  const isProcessing = isCheckingOut || isCodLoading;

  return (
    <div className="w-full overflow-x-hidden bg-white text-black font-sans">
      <Navbar />
      
      <div className="min-h-screen pb-0">
        <div className="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 md:pt-6">
          
          {/* Breadcrumb */}
          <nav className="flex flex-wrap items-center gap-1 sm:gap-1.5 text-[10px] sm:text-[11px] font-medium text-gray-500 mb-6 md:mb-8 tracking-wide">
            <Link href="/" className="hover:text-black transition-colors">Home</Link>
            <span>&gt;</span>
            <Link href="/shop" className="hover:text-black transition-colors">Shop</Link>
            <span>&gt;</span>
            <Link href={`/category/${productData.categoryId}`} className="hover:text-black transition-colors capitalize">
              {productData.categoryName || "Category"}
            </Link>
            <span>&gt;</span>
            <span className="text-black font-semibold border-b border-black pb-0.5 capitalize truncate min-w-0 max-w-[150px] sm:max-w-none">
              {productData.name}
            </span>
          </nav>

          {/* Payment Status Messages */}
          {paymentStatus === 'verifying' && (
            <div className="mb-8 p-4 bg-blue-50 border border-blue-200 text-blue-700 font-semibold text-sm flex items-center gap-2 rounded">
              <RefreshCcw size={16} className="animate-spin" /> Verifying your payment, please wait...
            </div>
          )}
          {paymentStatus === 'success' && (
            <div className="mb-8 p-4 bg-green-50 border border-green-200 text-green-700 font-semibold text-sm rounded">
              Payment successful! Your order has been placed.
            </div>
          )}
          {paymentStatus === 'cod_success' && (
            <div className="mb-8 p-4 bg-green-50 border border-green-200 text-green-700 font-semibold text-sm flex items-center gap-2 rounded">
              <Check size={18} /> Order Placed Successfully via Cash on Delivery!
            </div>
          )}
          {paymentStatus === 'failed' && (
            <div className="mb-8 p-4 bg-red-50 border border-red-200 text-red-700 font-semibold text-sm rounded">
              Payment failed or could not be verified. Please try again or contact support.
            </div>
          )}

          {/* MAIN PRODUCT SECTION */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12 lg:gap-20 items-start mb-16 md:mb-20">
            
            {/* Left: Image Gallery */}
            <div className="flex flex-col-reverse md:flex-row gap-3 md:gap-4 h-full w-full">
              {/* Thumbnails */}
              <div className="flex md:flex-col gap-2.5 md:gap-3 overflow-x-auto md:overflow-visible no-scrollbar shrink-0 w-full md:w-auto pb-2 md:pb-0 snap-x">
                {productData.images?.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(idx)}
                    className={`relative shrink-0 w-16 h-16 sm:w-20 sm:h-20 bg-[#f6f6f6] border-2 transition-all snap-start ${
                      activeImage === idx ? 'border-black' : 'border-transparent hover:border-gray-300'
                    } rounded-lg overflow-hidden flex items-center justify-center`}
                  >
                    <Image src={imgUrl} alt={`Thumbnail ${idx}`} fill quality={60} sizes="80px" className="object-cover rounded p-1" />
                  </button>
                ))}
              </div>

              {/* Main Image */}
              <div className="relative w-full aspect-square md:aspect-auto md:h-[600px] bg-[#f8f8f8] rounded-xl flex items-center justify-center">
                <div className="absolute top-4 left-4 sm:top-6 sm:left-6 bg-black text-white text-[9px] sm:text-[10px] font-bold px-2.5 sm:px-3 py-1 sm:py-1.5 uppercase tracking-wider rounded-full z-10">
                  NEW
                </div>
                <button className="absolute top-4 right-4 sm:top-6 sm:right-6 w-8 h-8 sm:w-10 sm:h-10 bg-white rounded-full flex items-center justify-center shadow-sm hover:shadow-md transition-shadow z-10">
                  <Maximize2 size={16} strokeWidth={1.5} className="sm:w-[18px] sm:h-[18px]" />
                </button>
                
                {productData.images?.length > 0 && (
                  <Image
                    src={productData.images[activeImage]}
                    alt={productData.name}
                    fill
                    priority
                    quality={80}
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-contain rounded-lg mix-blend-multiply p-4 sm:p-8"
                  />
                )}
              </div>
            </div>

            {/* Right: Product Details */}
            <div className="flex flex-col pt-0 lg:pt-4 w-full">
              <div className="flex justify-between items-start mb-2 gap-4">
                <div className="min-w-0">
                  <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight capitalize leading-tight break-words">
                    {productData.name}
                  </h1>
                  <p className="text-xs sm:text-sm text-gray-500 mt-1">SKU: {productData.sku}</p>
                </div>
                <button className="p-2 hover:bg-gray-100 rounded-full transition-colors shrink-0" aria-label="Add to wishlist">
                  <Heart size={22} strokeWidth={1.5} className="sm:w-6 sm:h-6" />
                </button>
              </div>

              {/* Reviews */}
              <div className="flex items-center gap-2 mb-5 md:mb-6">
                <div className="flex text-black">
                  <Star size={14} fill="currentColor" className="sm:w-4 sm:h-4" />
                  <Star size={14} fill="currentColor" className="sm:w-4 sm:h-4" />
                  <Star size={14} fill="currentColor" className="sm:w-4 sm:h-4" />
                  <Star size={14} fill="currentColor" className="sm:w-4 sm:h-4" />
                  <Star size={14} fill="currentColor" strokeWidth={0} className="text-gray-300 sm:w-4 sm:h-4" />
                </div>
                <span className="text-[11px] sm:text-xs font-medium text-gray-500">(125 Reviews)</span>
              </div>

              {/* Price */}
              <div className="flex items-baseline flex-wrap gap-2 sm:gap-3 mb-1 sm:mb-2">
                <span className="text-2xl sm:text-3xl font-black">₹{productData.discountPrice || productData.price}</span>
                {discountPercent > 0 && (
                  <>
                    <span className="text-base sm:text-lg text-gray-400 line-through font-semibold">₹{productData.price}</span>
                    <span className="text-xs sm:text-sm font-bold text-green-600">{discountPercent}% OFF</span>
                  </>
                )}
              </div>
              <p className="text-[10px] sm:text-[11px] text-gray-500 mb-5 md:mb-6">Inclusive of all taxes</p>

              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mb-6 md:mb-8 max-w-md">
                 {productData.shortDescription?.replace(/"shortDescription": /g, '').replace(/"/g, '') || "No description available."}
              </p>

              {/* Color Selector */}
              {productData.colors?.length > 0 && (
                <div className="mb-6 md:mb-8">
                  <div className="text-xs sm:text-sm mb-2.5 sm:mb-3">
                    Color: <span className="font-semibold text-black uppercase">
                      {typeof productData.colors[activeColor] === 'object' 
                        ? productData.colors[activeColor].color 
                        : productData.colors[activeColor]}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2.5 sm:gap-3">
                    {productData.colors.map((colorItem, idx) => {
                      const colorHex = typeof colorItem === 'object' ? colorItem.color : colorItem;
                      return (
                        <button 
                          key={idx}
                          onClick={() => setActiveColor(idx)}
                          className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full p-1 border-2 transition-colors shrink-0 ${activeColor === idx ? 'border-gray-400' : 'border-transparent'}`}
                        >
                          <div 
                            className={`w-full h-full rounded-full ${colorHex === '#ffffff' ? 'border border-gray-300' : ''}`}
                            style={{ backgroundColor: colorHex }}
                          ></div>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Size Selector */}
              {productData.sizes?.length > 0 && (
                <div className="mb-6 md:mb-8 w-full">
                  <div className="flex justify-between items-center mb-2.5 sm:mb-3">
                    <span className="text-xs sm:text-sm">Select Size</span>
                    <Link href="#" className="text-[10px] sm:text-xs font-semibold text-gray-500 underline underline-offset-2 hover:text-black">Size Guide</Link>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {productData.sizes.map((sizeValue, idx) => (
                      <button 
                        key={idx}
                        onClick={() => setActiveSize(sizeValue)}
                        className={`w-10 h-10 sm:w-12 sm:h-12 text-xs sm:text-sm font-semibold rounded border transition-all shrink-0 ${
                          activeSize === sizeValue ? 'bg-black text-white border-black' : 'bg-white text-black border-gray-300 hover:border-black'
                        }`}
                      >
                        {sizeValue}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Checkout Address Selector (logged-in only - guests get a modal at checkout) */}
              {token ? (
                <div className="mb-5 md:mb-6 bg-[#f9f9f9] p-3 sm:p-4 border border-gray-200 rounded w-full">
                  <label className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-gray-600 mb-2 sm:mb-3">
                    <MapPin size={12} className="sm:w-3.5 sm:h-3.5 shrink-0" /> DELIVER TO:
                  </label>
                  {addresses.length > 0 ? (
                    <select
                      value={selectedAddressId}
                      onChange={(e) => setSelectedAddressId(e.target.value)}
                      className="w-full border border-gray-300 bg-white p-2 text-xs sm:text-sm outline-none focus:border-black cursor-pointer"
                    >
                      <option value="" disabled>Select Delivery Address</option>
                      {addresses.map((addr) => (
                        <option key={addr.id} value={addr.id}>
                          {addr.label ? `${addr.label} - ` : ''} {addr.line1}, {addr.city}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="text-xs sm:text-sm text-gray-500">
                      No address found. <Link href="/profile" className="text-black border-b border-black font-semibold">Add one</Link> before buying.
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-xs sm:text-sm text-gray-500 mb-5 md:mb-6">
                  You'll be asked for your delivery details when you checkout.
                </p>
              )}

              {/* ACTIONS: Quantity, Cart & Buy Buttons */}
             {/* ACTIONS: Quantity, Cart & Buy Buttons - Optimized Layout */}
<div className="flex flex-col gap-3 mb-6 w-full">
  
  {/* Row 1: Quantity + Cart */}
  <div className="flex flex-row gap-2 w-full">
    {/* Quantity Selector */}
    <div className="flex items-center border border-gray-300 rounded w-[110px] h-11 shrink-0">
      <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-3 py-2 hover:bg-gray-50 transition-colors text-sm font-bold">-</button>
      <span className="flex-1 text-center font-bold text-xs">{quantity}</span>
      <button onClick={() => setQuantity(quantity + 1)} className="px-3 py-2 hover:bg-gray-50 transition-colors text-sm font-bold">+</button>
    </div>

    {/* Cart Button */}
    {isInCart ? (
       <button 
         onClick={() => router.push('/cart')}
         className="flex-1 h-11 bg-green-600 text-white text-[11px] font-bold uppercase tracking-tight flex items-center justify-center gap-1.5 hover:bg-green-700 transition-colors rounded shrink-0"
       >
         <Check size={14} strokeWidth={3} /> GO TO CART
       </button>
    ) : (
      <button 
        onClick={handleAddToCart}
        className="flex-1 h-11 bg-black text-white text-[11px] font-bold uppercase tracking-tight flex items-center justify-center gap-1.5 hover:bg-gray-800 transition-colors rounded shrink-0"
      >
        <ShoppingCart size={14} strokeWidth={2} /> ADD TO CART
      </button>
    )}
  </div>

  {/* Row 2: Online & COD Checkout */}
  <div className="flex flex-col sm:flex-row gap-3 w-full mt-4">
    {/* PAY NOW BUTTON */}
    <button
      onClick={onPayButtonClick}
      disabled={isProcessing || (token && !selectedAddressId)}
      className={`flex-1 h-14 border border-black flex items-center justify-center gap-3 transition-all duration-200 ${
        isProcessing || (token && !selectedAddressId)
          ? 'bg-gray-100 text-gray-400 border-gray-300 cursor-not-allowed'
          : 'bg-white text-black hover:bg-black hover:text-white'
      }`}
    >
      <Zap size={20} strokeWidth={2.5} />
      <span className="text-sm font-black uppercase tracking-[0.1em]">
        {isCheckingOut ? 'PROCESSING...' : 'PAY NOW'}
      </span>
    </button>

    {/* COD BUTTON */}
    <button
      onClick={onCodButtonClick}
      disabled={isProcessing || (token && !selectedAddressId)}
      className={`flex-1 h-14 border border-black flex items-center justify-center gap-3 transition-all duration-200 ${
        isProcessing || (token && !selectedAddressId)
          ? 'bg-gray-100 text-gray-400 border-gray-300 cursor-not-allowed'
          : 'bg-black text-white hover:bg-white hover:text-black'
      }`}
    >
      <PackageOpen size={20} strokeWidth={2.5} />
      <span className="text-sm font-black uppercase tracking-[0.1em]">
        {isCodLoading ? 'PROCESSING...' : 'COD'}
      </span>
    </button>
</div>
</div>

              {/* Mini Trust Badges */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 pt-5 md:pt-6 border-t border-gray-100 w-full">
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <Truck className="text-gray-700 w-5 h-5 sm:w-6 sm:h-6 shrink-0" strokeWidth={1.5} />
                  <div>
                    <h4 className="text-[10px] sm:text-[11px] font-bold">Free Shipping</h4>
                    <p className="text-[9px] sm:text-[10px] text-gray-500">Order above ₹1499</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <RefreshCcw className="text-gray-700 w-5 h-5 sm:w-6 sm:h-6 shrink-0" strokeWidth={1.5} />
                  <div>
                    <h4 className="text-[10px] sm:text-[11px] font-bold">Easy Returns</h4>
                    <p className="text-[9px] sm:text-[10px] text-gray-500">7 days exchange</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <ShieldCheck className="text-gray-700 w-5 h-5 sm:w-6 sm:h-6 shrink-0" strokeWidth={1.5} />
                  <div>
                    <h4 className="text-[10px] sm:text-[11px] font-bold">1 Year Warranty</h4>
                    <p className="text-[9px] sm:text-[10px] text-gray-500">On all products</p>
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* BOTTOM TABS */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-20 pt-10 md:pt-16 border-t border-gray-200 mb-16 md:mb-20 w-full overflow-hidden">
            <div className="lg:col-span-5 w-full">
              <div className="flex gap-6 sm:gap-8 border-b border-gray-200 mb-6 md:mb-8 overflow-x-auto no-scrollbar w-full">
                {['DESCRIPTION', 'FEATURES', 'REVIEWS (125)'].map((tab) => (
                  <button 
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`text-[10px] sm:text-[11px] font-bold uppercase tracking-widest pb-2.5 sm:pb-3 whitespace-nowrap transition-all ${
                      activeTab === tab ? 'text-black border-b-2 border-black' : 'text-gray-400 hover:text-gray-600'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {activeTab === 'DESCRIPTION' && (
                <div className="text-xs sm:text-sm text-gray-600 leading-relaxed pr-0 md:pr-4 whitespace-pre-wrap">
                  {productData.fullDescription?.replace(/"shortDescription": /g, '').replace(/"/g, '') || "No description available."}
                </div>
              )}
            </div>
          </div>

        </div>

        {/* BOTTOM BLACK TRUST BAR */}
        <div className="w-full bg-black text-white border-t border-zinc-800">
          <div className="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 lg:gap-4 divide-y sm:divide-y-0 sm:divide-x divide-zinc-800">
            <div className="flex items-center gap-3 md:gap-4 justify-start sm:justify-center text-left pt-0">
              <Award className="shrink-0 w-7 h-7 sm:w-8 sm:h-8" strokeWidth={1} />
              <div>
                <h4 className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider mb-1">Premium Quality</h4>
                <p className="text-[9px] sm:text-[10px] text-gray-400">Carefully crafted for you</p>
              </div>
            </div>
            <div className="flex items-center gap-3 md:gap-4 justify-start sm:justify-center text-left pt-6 sm:pt-0">
              <ShieldCheck className="shrink-0 w-7 h-7 sm:w-8 sm:h-8" strokeWidth={1} />
              <div>
                <h4 className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider mb-1">Secure Payments</h4>
                <p className="text-[9px] sm:text-[10px] text-gray-400">100% secure transactions</p>
              </div>
            </div>
            <div className="flex items-center gap-3 md:gap-4 justify-start sm:justify-center text-left pt-6 sm:pt-0 sm:pl-4 lg:pl-0 border-t sm:border-t-0 border-zinc-800">
              <PackageOpen className="shrink-0 w-7 h-7 sm:w-8 sm:h-8" strokeWidth={1} />
              <div>
                <h4 className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider mb-1">Easy Returns</h4>
                <p className="text-[9px] sm:text-[10px] text-gray-400">Hassle-free returns</p>
              </div>
            </div>
            <div className="flex items-center gap-3 md:gap-4 justify-start sm:justify-center text-left pt-6 sm:pt-0 sm:pl-4 lg:pl-0 border-t sm:border-t-0 border-zinc-800">
              <Truck className="shrink-0 w-7 h-7 sm:w-8 sm:h-8" strokeWidth={1} />
              <div>
                <h4 className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider mb-1">Fast Delivery</h4>
                <p className="text-[9px] sm:text-[10px] text-gray-400">Quick delivery at your door</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <GuestCheckoutModal
        isOpen={showGuestModal}
        guestInfo={guestInfo}
        onChange={setGuestInfo}
        onClose={() => setShowGuestModal(false)}
        onConfirm={handleGuestModalConfirm}
        isSubmitting={isProcessing}
        confirmLabel={pendingAction === 'cod' ? 'PLACE COD ORDER' : 'CONTINUE TO PAYMENT'}
      />

      <Footer />
    </div>
  );
}