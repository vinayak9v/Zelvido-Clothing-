'use client';

import { useEffect, useState } from 'react';
import { Loader2, CreditCard, Mail } from 'lucide-react';

const EMPTY_FORM = {
  CASHFREE_ENV: 'PROD',
  CASHFREE_CLIENT_ID: '',
  CASHFREE_CLIENT_SECRET: '',
  GMAIL_USER: '',
  GMAIL_APP_PASSWORD: '',
};

export default function SettingsPage() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [secrets, setSecrets] = useState({}); // { KEY: '••••abcd' } -- sirf yeh dikhane ke liye ki value set hai
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState(null); // { type: 'success' | 'error', text }

  // API response ko form mein bharta hai -- secret fields hamesha khaali rehte hain, naya type karo to hi update hoga
  const applySettings = (data) => {
    if (data.success) {
      setForm({ ...EMPTY_FORM, ...data.data.values, CASHFREE_ENV: data.data.values.CASHFREE_ENV || 'PROD' });
      setSecrets(data.data.secrets);
    } else {
      setMessage({ type: 'error', text: data.message || 'Failed to load settings' });
    }
  };

  const fetchSettings = () => fetch('/api/zelvido/admin/settings').then((res) => res.json());

  useEffect(() => {
    fetchSettings()
      .then(applySettings)
      .catch(() => setMessage({ type: 'error', text: 'Failed to load settings' }))
      .finally(() => setIsLoading(false));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setMessage(null);

    try {
      const res = await fetch('/api/zelvido/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (data.success) {
        setMessage({ type: 'success', text: 'Settings saved successfully.' });
        applySettings(await fetchSettings());
      } else {
        setMessage({ type: 'error', text: data.message || 'Failed to save settings' });
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to save settings' });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20 text-gray-400">
        <Loader2 size={24} className="animate-spin" />
      </div>
    );
  }

  const inputClass =
    'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-black transition-colors';

  return (
    <form onSubmit={handleSave} className="max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Settings</h1>
      <p className="text-sm text-gray-500 mb-6">
        Yahan save ki gayi values .env se zyada priority leti hain.
      </p>

      {/* Cashfree */}
      <section className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mb-6">
        <div className="flex items-center gap-2 mb-5">
          <CreditCard size={18} />
          <h2 className="font-bold text-gray-900">Payments (Cashfree)</h2>
        </div>

        <div className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-2">Mode</label>
            <select name="CASHFREE_ENV" value={form.CASHFREE_ENV} onChange={handleChange} className={inputClass}>
              <option value="PROD">Live (PROD)</option>
              <option value="TEST">Test (Sandbox)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-2">App ID (Client ID)</label>
            <input name="CASHFREE_CLIENT_ID" value={form.CASHFREE_CLIENT_ID} onChange={handleChange} className={inputClass} autoComplete="off" />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-2">Secret Key</label>
            <input
              type="password"
              name="CASHFREE_CLIENT_SECRET"
              value={form.CASHFREE_CLIENT_SECRET}
              onChange={handleChange}
              placeholder={secrets.CASHFREE_CLIENT_SECRET ? `Saved (${secrets.CASHFREE_CLIENT_SECRET}) - change karne ke liye naya likhein` : 'Secret key'}
              className={inputClass}
              autoComplete="new-password"
            />
          </div>
        </div>
      </section>

      {/* Gmail */}
      <section className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mb-6">
        <div className="flex items-center gap-2 mb-5">
          <Mail size={18} />
          <h2 className="font-bold text-gray-900">Email (Gmail)</h2>
        </div>

        <div className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-2">Gmail Address</label>
            <input type="email" name="GMAIL_USER" value={form.GMAIL_USER} onChange={handleChange} className={inputClass} autoComplete="off" />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-2">App Password</label>
            <input
              type="password"
              name="GMAIL_APP_PASSWORD"
              value={form.GMAIL_APP_PASSWORD}
              onChange={handleChange}
              placeholder={secrets.GMAIL_APP_PASSWORD ? `Saved (${secrets.GMAIL_APP_PASSWORD}) - change karne ke liye naya likhein` : 'Gmail app password'}
              className={inputClass}
              autoComplete="new-password"
            />
          </div>
        </div>
      </section>

      {message && (
        <p className={`text-sm mb-4 ${message.type === 'success' ? 'text-green-600' : 'text-red-600'}`}>
          {message.text}
        </p>
      )}

      <button
        type="submit"
        disabled={isSaving}
        className="bg-black text-white text-sm font-semibold px-6 py-2.5 rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-60 flex items-center gap-2"
      >
        {isSaving && <Loader2 size={16} className="animate-spin" />}
        Save Settings
      </button>
    </form>
  );
}
