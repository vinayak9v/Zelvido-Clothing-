'use client';

import { User, Phone, MapPin } from 'lucide-react';

// Login ke bina checkout karne wale users ke liye naam/phone/delivery address form.
export default function GuestCheckoutForm({ guestInfo, onChange }) {
  const handleChange = (e) => {
    onChange({ ...guestInfo, [e.target.name]: e.target.value });
  };

  return (
    <div className="flex flex-col gap-3 mb-6">
      <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-600">
        <MapPin size={14} /> GUEST CHECKOUT DETAILS
      </label>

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
