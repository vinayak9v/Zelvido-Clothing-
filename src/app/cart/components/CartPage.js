'use client';

import { useState, useEffect, Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useSelector, useDispatch } from 'react-redux';
import { removeFromCart, updateQuantity } from '../../../../redux/cartSlice';
import { ArrowLeft, Minus, Plus, X, Tag, Layers, RefreshCcw, ShieldCheck, Truck, MapPin } from 'lucide-react';
import { EMPTY_GUEST_INFO, isGuestInfoComplete, GuestCheckoutModal } from '../../../components/components/GuestCheckoutForm';

export const dynamic = "force-dynamic";

function CartContent() {
  const searchParams = useSearchParams();
  
  // --- HYDRATION FIX ---
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // --- REDUX STORE ---
  const cartItems = useSelector((state) => state.cart.items) || [];
  const dispatch = useDispatch();

  // --- LOCAL STATES ---
  const [token, setToken] = useState('');
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [guestInfo, setGuestInfo] = useState(EMPTY_GUEST_INFO);
  const [showGuestModal, setShowGuestModal] = useState(false);
  const [pendingAction, setPendingAction] = useState(null); // 'cashfree' | 'cod'
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [isCodLoading, setIsCodLoading] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState(null); // 'success' | 'failed' | 'verifying' | 'cod_success'

  const API_BASE = '/api/user';

  // --- 1. INITIALIZE & FETCH ADDRESSES ---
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

  // --- 2. VERIFY CASHFREE PAYMENT (Fallback for Redirection) ---
  useEffect(() => {
    // If mobile browser blocks modal and redirects, they will come back here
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
      
      // Checking data.success from ok() wrapper
      if (data.success && data.data.is_paid) {
        setPaymentStatus('success');
        // If you have clearCart in Redux, you can call it here:
        // dispatch(clearCart());
      } else {
        setPaymentStatus('failed');
      }
    } catch (error) {
      console.error('Verification failed:', error);
      setPaymentStatus('failed');
    }
  };

  // --- 3. CREATE ORDER & PROCEED TO CASHFREE PAYMENT (MODAL) ---
  const handleCheckout = async () => {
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
      const formattedItems = cartItems.map(item => ({
        productId: Number(item.id) || item.productId,
        quantity: Number(item.quantity),
        price: Number(item.price),
        size: item.size?.toString() || "",
        color: item.color || ""
      }));

      const res = await fetch(`/api/payment/create-order`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify(
          token
            ? { addressId: Number(selectedAddressId), items: formattedItems }
            : { guest: guestInfo, items: formattedItems }
        )
      });
      
      const responseText = await res.text();
      let response;
      
      try {
        response = JSON.parse(responseText);
      } catch (e) {
        throw new Error(`Status ${res.status}: ${responseText.substring(0, 100)}...`);
      }

      if (!res.ok || !response.success) {
        throw new Error(response.message || `Backend rejected the request (Status ${res.status})`);
      }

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

  // --- 4. CASH ON DELIVERY (COD) CHECKOUT ---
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
    try {
      const formattedItems = cartItems.map(item => ({
        productId: Number(item.id) || item.productId,
        quantity: Number(item.quantity),
        price: Number(item.price),
        size: item.size?.toString() || "",
        color: item.color || ""
      }));

      const res = await fetch(`/api/cod`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify(
          token
            ? { addressId: Number(selectedAddressId), items: formattedItems }
            : { guest: guestInfo, items: formattedItems }
        )
      });

      let data;
      const responseText = await res.text();
      try {
        data = JSON.parse(responseText);
      } catch (e) {
        throw new Error(`Status ${res.status}: Failed to parse response.`);
      }

      if (!res.ok) {
        throw new Error(data.message || `COD Order failed (Status ${res.status})`);
      }

      setPaymentStatus('cod_success');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      
    } catch (error) {
      console.error('COD Checkout failed:', error);
      alert(error.message || "Something went wrong during COD checkout.");
    } finally {
      setIsCodLoading(false);
    }
  };

  // --- 5. CHECKOUT BUTTON CLICKS: login hai to direct proceed, warna guest modal khole ---
  const onPayButtonClick = () => {
    if (token) {
      handleCheckout();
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
    if (pendingAction === 'cashfree') handleCheckout();
    else if (pendingAction === 'cod') handleCODCheckout();
  };

  // --- CART HANDLERS ---
  const handleUpdateQuantity = (id, currentQuantity, change) => {
    const newQuantity = currentQuantity + change;
    if (newQuantity >= 1) {
      dispatch(updateQuantity({ id, quantity: newQuantity }));
    }
  };

  const handleRemoveItem = (id) => {
    dispatch(removeFromCart(id));
  };

  // --- CALCULATIONS ---
  const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const discount = Math.floor(subtotal * 0.1); // 10% discount for demo
  const total = subtotal - discount;
  const totalItems = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  if (!isMounted) {
    return <div className="min-h-screen bg-white font-sans text-black pb-20" />; 
  }

  const isProcessing = isCheckingOut || isCodLoading;

  return (
    <div className="min-h-screen bg-white font-sans text-black pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        
        {/* Header Section */}
        <div className="mb-8">
          <p className="text-[11px] font-semibold tracking-widest text-gray-500 uppercase mb-4">
            HOME / CART
          </p>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tight">YOUR CART</h1>
              <p className="text-sm text-gray-500 mt-1">{totalItems} Items</p>
            </div>
            <Link href="/shop" className="flex items-center text-xs font-bold uppercase tracking-widest text-gray-600 hover:text-black transition-colors">
              <ArrowLeft size={16} strokeWidth={2} className="mr-2" /> CONTINUE SHOPPING
            </Link>
          </div>
        </div>

        {/* Payment Status Messages */}
        {paymentStatus === 'verifying' && (
          <div className="mb-8 p-4 bg-blue-50 border border-blue-200 text-blue-700 font-semibold text-sm flex items-center gap-2">
            <RefreshCcw size={16} className="animate-spin" /> Verifying your payment, please wait...
          </div>
        )}
        {paymentStatus === 'success' && (
          <div className="mb-8 p-4 bg-green-50 border border-green-200 text-green-700 font-semibold text-sm">
            Payment successful! Your order has been placed.
          </div>
        )}
        {paymentStatus === 'cod_success' && (
          <div className="mb-8 p-4 bg-green-50 border border-green-200 text-green-700 font-semibold text-sm">
            Order Placed Successfully via Cash on Delivery!
          </div>
        )}
        {paymentStatus === 'failed' && (
          <div className="mb-8 p-4 bg-red-50 border border-red-200 text-red-700 font-semibold text-sm">
            Payment failed or could not be verified. Please try again or contact support.
          </div>
        )}

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* Left Column: Cart Items */}
          <div className="lg:col-span-8 border border-gray-200">
            {cartItems.length > 0 ? (
              <div className="divide-y divide-gray-200">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex flex-col sm:flex-row items-center sm:items-start justify-between p-6 gap-6 relative">
                    
                    <div className="flex items-center gap-6 w-full sm:w-auto">
                      <div className="relative w-24 h-24 sm:w-32 sm:h-32 bg-[#f9f9f9] flex-shrink-0">
                        <Image 
                          src={item.image} 
                          alt={item.name} 
                          fill 
                          className="object-contain p-2"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <h3 className="text-sm font-bold uppercase tracking-wide">{item.name}</h3>
                        {item.size && <p className="text-xs text-gray-500">Size: {item.size}</p>}
                        {item.color && <p className="text-xs text-gray-500">Color: {item.color}</p>}
                        <p className="text-sm font-bold mt-2">₹{item.price.toLocaleString('en-IN')}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-8 sm:gap-12 mt-4 sm:mt-0">
                      <div className="flex items-center border border-gray-300 w-[100px]">
                        <button onClick={() => handleUpdateQuantity(item.id, item.quantity, -1)} className="px-3 py-2 text-gray-500 hover:text-black">
                          <Minus size={14} />
                        </button>
                        <span className="flex-1 text-center text-sm font-semibold">{item.quantity}</span>
                        <button onClick={() => handleUpdateQuantity(item.id, item.quantity, 1)} className="px-3 py-2 text-gray-500 hover:text-black">
                          <Plus size={14} />
                        </button>
                      </div>

                      <div className="text-sm font-bold w-[70px] text-right">
                        ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                      </div>

                      <button onClick={() => handleRemoveItem(item.id)} className="text-gray-400 hover:text-red-500 sm:absolute sm:top-6 sm:right-6 lg:static">
                        <X size={20} strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center text-gray-500 font-medium">Your cart is currently empty.</div>
            )}
          </div>

          {/* Right Column: Order Summary */}
          <div className="lg:col-span-4 bg-[#f8f8f8] p-8 sticky top-8 border border-gray-200">
            <h2 className="text-base font-bold uppercase tracking-wide mb-6">ORDER SUMMARY</h2>
            
            <div className="flex flex-col gap-4 text-sm mb-6 border-b border-gray-200 pb-6">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal ({totalItems} Items)</span>
                <span className="font-semibold text-black">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span className="font-bold text-black uppercase">Free</span>
              </div>
              {discount > 0 && cartItems.length > 0 && (
                <div className="flex justify-between text-gray-600">
                  <span>Discount</span>
                  <span className="font-semibold text-[#22c55e]">-₹{discount.toLocaleString('en-IN')}</span>
                </div>
              )}
            </div>

            <div className="flex justify-between items-center mb-6">
              <span className="text-lg font-bold">Total</span>
              <span className="text-2xl font-black">₹{total > 0 ? total.toLocaleString('en-IN') : 0}</span>
            </div>

            {/* Address Selection (logged-in only - guests get a modal at checkout) */}
            {cartItems.length > 0 && (
              token ? (
                <div className="mb-6">
                  <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-600 mb-2">
                    <MapPin size={14} /> DELIVER TO:
                  </label>
                  {addresses.length > 0 ? (
                    <select
                      value={selectedAddressId}
                      onChange={(e) => setSelectedAddressId(e.target.value)}
                      className="w-full border border-gray-300 bg-white p-3 text-sm outline-none focus:border-black cursor-pointer"
                    >
                      <option value="" disabled>Select Delivery Address</option>
                      {addresses.map((addr) => (
                        <option key={addr.id} value={addr.id}>
                          {addr.label ? `${addr.label} - ` : ''} {addr.line1}, {addr.city} - {addr.pincode}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="text-sm text-gray-500">
                      No address found. <Link href="/profile" className="text-black border-b border-black font-semibold">Add one in Profile</Link>.
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-xs text-gray-500 mb-6">
                  You'll be asked for your delivery details when you checkout.
                </p>
              )
            )}

            <div className="flex flex-col gap-3">
              {/* Cashfree Payment Button */}
              <button
                onClick={onPayButtonClick}
                className={`w-full text-white text-[11px] font-black uppercase tracking-widest py-4 transition-colors flex justify-center items-center gap-2 ${
                  cartItems.length === 0 || isProcessing || (token && !selectedAddressId && addresses.length > 0)
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-black hover:bg-gray-800 active:scale-[0.98]'
                }`}
                disabled={cartItems.length === 0 || isProcessing}
              >
                {isCheckingOut ? 'PROCESSING...' : 'PAY WITH CASHFREE'}
              </button>

              {/* Cash On Delivery Button */}
              <button
                onClick={onCodButtonClick}
                className={`w-full border border-black text-black text-[11px] font-black uppercase tracking-widest py-4 transition-colors flex justify-center items-center gap-2 ${
                  cartItems.length === 0 || isProcessing || (token && !selectedAddressId && addresses.length > 0)
                    ? 'border-gray-400 text-gray-400 cursor-not-allowed bg-transparent'
                    : 'bg-white hover:bg-gray-100 active:scale-[0.98]'
                }`}
                disabled={cartItems.length === 0 || isProcessing}
              >
                {isCodLoading ? 'PROCESSING...' : 'CASH ON DELIVERY'}
              </button>
              
              <button className="w-full border border-gray-300 bg-transparent text-black text-[11px] font-bold uppercase tracking-widest py-4 flex items-center justify-center gap-2 hover:bg-white transition-colors">
                <Tag size={16} strokeWidth={2} /> APPLY COUPON
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Trust Badges */}
        <div className="mt-20 border border-gray-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-gray-200">
          <div className="p-8 flex items-start gap-4">
            <Layers className="text-black shrink-0" size={28} strokeWidth={1.5} />
            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-wider mb-1">Premium Quality</h4>
              <p className="text-[11px] text-gray-500 leading-relaxed">High grade raw materials<br/>for maximum durability.</p>
            </div>
          </div>
          <div className="p-8 flex items-start gap-4">
            <RefreshCcw className="text-black shrink-0" size={28} strokeWidth={1.5} />
            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-wider mb-1">Easy Returns</h4>
              <p className="text-[11px] text-gray-500 leading-relaxed">Simple returns process<br/>within 7 days.</p>
            </div>
          </div>
          <div className="p-8 flex items-start gap-4">
            <ShieldCheck className="text-black shrink-0" size={28} strokeWidth={1.5} />
            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-wider mb-1">Secure Payment</h4>
              <p className="text-[11px] text-gray-500 leading-relaxed">100% secure payments<br/>secured by Cashfree.</p>
            </div>
          </div>
          <div className="p-8 flex items-start gap-4">
            <Truck className="text-black shrink-0" size={28} strokeWidth={1.5} />
            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-wider mb-1">Free Shipping</h4>
              <p className="text-[11px] text-gray-500 leading-relaxed">Free delivery on all orders<br/>above ₹999.</p>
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
    </div>
  );
}

export default function CartPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white font-sans text-black pb-20 flex items-center justify-center">Loading cart...</div>}>
      <CartContent />
    </Suspense>
  );
}