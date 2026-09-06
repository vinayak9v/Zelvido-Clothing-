import React from 'react';
import Head from 'next/head';
import Navbar from '../../components/components/Navbar';
import Footer from '../../components/components/Footer';

export default function TermsAndConditions() {
  return (
   <diV>
    <Navbar/>
     <div className="min-h-screen bg-black text-gray-200 font-sans leading-relaxed selection:bg-white selection:text-black">
      <Head>
        <title>Terms & Conditions | Zelvido</title>
        <meta name="description" content="Terms and Conditions for Zelvido" />
      </Head>

      <main className="max-w-4xl mx-auto px-6 py-16 md:py-24">
        <h1 className="text-4xl md:text-6xl font-bold text-white mb-2 tracking-tight">
          Terms & Conditions
        </h1>
        <p className="text-gray-400 mb-10 font-medium">Last Updated: July 4, 2026</p>

        <div className="space-y-10">
          <section>
            <p className="text-lg">
              Welcome to <strong>Zelvido</strong>. By accessing or using our website, you agree to be bound by these Terms & Conditions. Please read them carefully before making any purchase or using our services.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">1. General Overview</h2>
            <p>
              This website is operated by Zelvido. Throughout the site, the terms &quot;we&quot;, &quot;us&quot; and &quot;our&quot; refer to Zelvido. We offer this website, including all information, tools, and services available to you, the user, conditioned upon your acceptance of all terms, conditions, policies, and notices stated here.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">2. Products and Services</h2>
            <p className="mb-3">
              We have made every effort to display as accurately as possible the colors and images of our products that appear on the store. However, we cannot guarantee that your computer monitor&apos;s display of any color will be accurate.
            </p>
            <p>
              We reserve the right to limit the sales of our products or services to any person, geographic region, or jurisdiction. We may exercise this right on a case-by-case basis. All descriptions of products or product pricing are subject to change at any time without notice, at our sole discretion.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">3. Accuracy of Billing and Account Information</h2>
            <p>
              We reserve the right to refuse any order you place with us. We may, in our sole discretion, limit or cancel quantities purchased per person, per household, or per order. You agree to provide current, complete, and accurate purchase and account information for all purchases made at our store.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">4. Third-Party Links</h2>
            <p>
              Certain content, products, and services available via our Service may include materials from third parties. Third-party links on this site may direct you to third-party websites that are not affiliated with us. We are not responsible for examining or evaluating the content or accuracy and we do not warrant and will not have any liability or responsibility for any third-party materials or websites.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">5. Governing Law</h2>
            <p>
              These Terms of Service and any separate agreements whereby we provide you Services shall be governed by and construed in accordance with the applicable laws of India.
            </p>
          </section>

          <section className="bg-zinc-900 p-8 rounded-xl border border-zinc-800 mt-12">
            <h2 className="text-2xl font-bold text-white mb-6">6. Contact Information</h2>
            <p className="mb-4">Questions about the Terms & Conditions should be sent to us using the details below:</p>
            <div className="space-y-2 text-gray-300">
              <p><strong className="text-white">Zelvido Support</strong></p>
              <p><strong className="text-white">Email:</strong> <a href="mailto:Zelvidocare@gmail.com" className="hover:text-white transition-colors">Zelvidocare@gmail.com</a></p>
              <p><strong className="text-white">Phone:</strong> <a href="tel:+918269203038" className="hover:text-white transition-colors">+91 82692 03038</a></p>
            </div>
          </section>
        </div>
      </main>
    </div>
    <Footer/>
   </diV>
  );
}