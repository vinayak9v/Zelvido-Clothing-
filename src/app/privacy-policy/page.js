import React from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Navbar from '../../components/components/Navbar';
import Footer from '../../components/components/Footer';

export default function PrivacyPolicy() {
  return (
   <div>
    <Navbar/>
     <div className="min-h-screen bg-black text-gray-200 font-sans leading-relaxed selection:bg-white selection:text-black">
      <Head>
        <title>Privacy Policy | Zelvido</title>
        <meta name="description" content="Privacy Policy for Zelvido" />
      </Head>

      <main className="max-w-4xl mx-auto px-6 py-16 md:py-24">
        <h1 className="text-4xl md:text-6xl font-bold text-white mb-2 tracking-tight">
          Privacy Policy
        </h1>
        <p className="text-gray-400 mb-10 font-medium">Effective Date: July 4, 2026</p>

        <div className="space-y-10">
          <section>
            <p className="text-lg">
              Welcome to <strong>Zelvido</strong>. Your privacy is important to us. This Privacy Policy explains how Zelvido (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;) collects, uses, stores, and protects your personal information when you visit or use our website <Link href="https://www.zelvido.in" className="text-white underline hover:text-gray-300 transition-colors">https://www.zelvido.in</Link>.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">1. Information We Collect</h2>
            <p className="mb-3">When you use our website, we may collect the following information:</p>
            <ul className="list-disc pl-6 space-y-2 text-gray-300">
              <li>Full Name</li>
              <li>Mobile Number</li>
              <li>Email Address</li>
              <li>Shipping & Billing Address</li>
              <li>Order Details</li>
              <li>Payment Information (processed securely through third-party payment gateways)</li>
              <li>IP Address</li>
              <li>Browser and Device Information</li>
              <li>Cookies and Usage Data</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">2. How We Use Your Information</h2>
            <p className="mb-3">We use your information to:</p>
            <ul className="list-disc pl-6 space-y-2 text-gray-300">
              <li>Process and deliver your orders.</li>
              <li>Provide customer support.</li>
              <li>Send order confirmations and shipping updates.</li>
              <li>Improve our products and services.</li>
              <li>Prevent fraud and unauthorized activities.</li>
              <li>Comply with legal obligations.</li>
              <li>Send promotional offers and updates (only where permitted).</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">3. Payment Information</h2>
            <p className="mb-2">Zelvido does not store your debit card, credit card, UPI PIN, or banking credentials on its servers.</p>
            <p>All online payments are securely processed through trusted payment gateway providers using industry-standard encryption and security protocols.</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">4. Cookies</h2>
            <p className="mb-3">Our website uses cookies to:</p>
            <ul className="list-disc pl-6 space-y-2 text-gray-300 mb-4">
              <li>Improve website functionality.</li>
              <li>Remember your preferences.</li>
              <li>Analyze website traffic.</li>
              <li>Enhance your shopping experience.</li>
            </ul>
            <p>You may disable cookies through your browser settings, although some website features may not function properly.</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">5. Sharing of Information</h2>
            <p className="mb-3">We do not sell, rent, or trade your personal information. We may share your information only with:</p>
            <ul className="list-disc pl-6 space-y-2 text-gray-300 mb-4">
              <li>Payment Gateway Providers</li>
              <li>Shipping & Logistics Partners</li>
              <li>Technology Service Providers</li>
              <li>Government or Legal Authorities where required by law</li>
            </ul>
            <p>These partners are required to protect your information and use it only for providing their services.</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">6. Data Security</h2>
            <p className="mb-2">We implement appropriate technical and organizational measures to protect your personal information against unauthorized access, misuse, disclosure, alteration, or destruction.</p>
            <p>Although we strive to protect your data, no method of transmission over the Internet is completely secure.</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">7. Order & Shipping Information</h2>
            <p>The information you provide is used solely for order processing, shipping, delivery, customer support, returns, refunds, and warranty-related services.</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">8. Your Rights</h2>
            <p className="mb-3">You may request to:</p>
            <ul className="list-disc pl-6 space-y-2 text-gray-300 mb-4">
              <li>Access your personal information.</li>
              <li>Correct inaccurate information.</li>
              <li>Delete your account (subject to legal obligations).</li>
              <li>Opt out of promotional communications.</li>
            </ul>
            <p>For any privacy-related requests, please contact us.</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">9. Third-Party Services</h2>
            <p className="mb-2">Our website may contain links or integrations with third-party services such as payment gateways, courier companies, analytics providers, or social media platforms.</p>
            <p>Their privacy practices are governed by their own respective privacy policies.</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">10. Children&apos;s Privacy</h2>
            <p>Our website is not intended for individuals under the age of 18. We do not knowingly collect personal information from children.</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">11. Changes to this Privacy Policy</h2>
            <p>Zelvido reserves the right to modify this Privacy Policy at any time. Updated versions will be published on this page with the revised effective date.</p>
          </section>

          <section className="bg-zinc-900 p-8 rounded-xl border border-zinc-800 mt-12">
            <h2 className="text-2xl font-bold text-white mb-6">12. Contact Us</h2>
            <p className="mb-4">If you have any questions regarding this Privacy Policy, please contact us:</p>
            <div className="space-y-2 text-gray-300">
              <p><strong className="text-white">Zelvido</strong></p>
              <p><strong className="text-white">Website:</strong> <Link href="https://www.zelvido.in" className="hover:text-white transition-colors">https://www.zelvido.in</Link></p>
              <p><strong className="text-white">Email:</strong> <a href="mailto:Zelvidocare@gmail.com" className="hover:text-white transition-colors">Zelvidocare@gmail.com</a></p>
              <p><strong className="text-white">Phone:</strong> <a href="tel:++918269203038" className="hover:text-white transition-colors">+91 8269203038</a></p>
              <p><strong className="text-white">Business Hours:</strong> Monday to Saturday, 10:00 AM – 6:00 PM (IST)</p>
            </div>
          </section>
        </div>
      </main>
    </div>
    <Footer/>
   </div>
  );
}