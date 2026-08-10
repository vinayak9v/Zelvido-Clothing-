'use client';

import { User, Phone, X, Loader2 } from 'lucide-react';

// Login ke bina checkout karne wale users ke liye naam/phone/delivery address form.
// Sirf GuestCheckoutModal ke andar use hota hai.
function GuestCheckoutForm({ guestInfo, onChange }) {
  const handleChange = (e) => {
    onChange({ ...guestInfo, [e.target.name]: e.target.value });
  };

  return (
    <div className="flex flex-col gap-3 mb-6">
      <div className="relative">
        <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} strokeWidth={1.5} />
        <input
          type="text"
          name="name"
          value={guestInfo.name}
          onChange={handleChange}
          placeholder="Full Name"
          className="w-full border border-gray-300 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-black"
        />
      </div>

      <div className="relative">
        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} strokeWidth={1.5} />
        <input
          type="tel"
          name="phone"
          value={guestInfo.phone}
          onChange={handleChange}
          placeholder="Phone Number"
          className="w-full border border-gray-300 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-black"
        />
      </div>

      <input
        type="text"
        name="line1"
        value={guestInfo.line1}
        onChange={handleChange}
        placeholder="Address Line 1"
        className="w-full border border-gray-300 bg-white py-2.5 px-3 text-sm outline-none focus:border-black"
      />

      <input
        type="text"
        name="line2"
        value={guestInfo.line2}
        onChange={handleChange}
        placeholder="Address Line 2 (optional)"
        className="w-full border border-gray-300 bg-white py-2.5 px-3 text-sm outline-none focus:border-black"
      />

      <div className="grid grid-cols-2 gap-3">
        <input
          type="text"
          name="city"
          value={guestInfo.city}
          onChange={handleChange}
          placeholder="City"
          className="w-full border border-gray-300 bg-white py-2.5 px-3 text-sm outline-none focus:border-black"
        />
        <input
          type="text"
          name="state"
          value={guestInfo.state}
          onChange={handleChange}
          placeholder="State"
          className="w-full border border-gray-300 bg-white py-2.5 px-3 text-sm outline-none focus:border-black"
        />
      </div>

      <input
        type="text"
        name="pincode"
        value={guestInfo.pincode}
        onChange={handleChange}
        placeholder="Pincode"
        className="w-full border border-gray-300 bg-white py-2.5 px-3 text-sm outline-none focus:border-black"
      />
    </div>
  );
}

export const EMPTY_GUEST_INFO = {
  name: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  pincode: '',
};

export function isGuestInfoComplete(guestInfo) {
  return Boolean(
    guestInfo.name.trim() &&
    guestInfo.phone.trim() &&
    guestInfo.line1.trim() &&
    guestInfo.city.trim() &&
    guestInfo.state.trim() &&
    guestInfo.pincode.trim()
  );
}

// Login na hone par checkout button click hote hi yeh popup khulta hai.
// Login wale users ke liye yeh kabhi nahi dikhta - unka flow direct address se chalta hai.
export function GuestCheckoutModal({ isOpen, guestInfo, onChange, onClose, onConfirm, isSubmitting, confirmLabel }) {
  if (!isOpen) return null;

  const handleConfirm = () => {
    if (!isGuestInfoComplete(guestInfo)) {
      alert('Please fill your name, phone and complete delivery address.');
      return;
    }
    onConfirm();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b border-gray-200">
          <h3 className="text-sm font-black uppercase tracking-widest">Guest Checkout Details</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-black transition-colors" aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <div className="p-5">
          <GuestCheckoutForm guestInfo={guestInfo} onChange={onChange} />

          <button
            onClick={handleConfirm}
            disabled={isSubmitting}
            className="w-full flex items-center justify-center gap-2 bg-black text-white text-[11px] font-black uppercase tracking-widest py-4 hover:bg-gray-800 transition-colors disabled:bg-gray-400"
          >
            {isSubmitting && <Loader2 size={16} className="animate-spin" />}
            {isSubmitting ? 'PROCESSING...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
