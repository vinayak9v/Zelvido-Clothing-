import React from 'react';
import Head from 'next/head';
import Navbar from '../../components/components/Navbar';
import Footer from '../../components/components/Footer';

export default function RefundCancellationPolicy() {
  return (
    <div>
        <Navbar/>
        <div className="min-h-screen bg-black text-gray-200 font-sans leading-relaxed selection:bg-white selection:text-black">
      <Head>
        <title>Refund & Cancellation Policy | Zelvido</title>
        <meta name="description" content="Refund and Cancellation Policy for Zelvido" />
      </Head>

      <main className="max-w-4xl mx-auto px-6 py-16 md:py-24">
        <h1 className="text-4xl md:text-6xl font-bold text-white mb-2 tracking-tight">
          Refund & Cancellation Policy
        </h1>
        <p className="text-gray-400 mb-10 font-medium">Last Updated: July 4, 2026</p>

        <div className="space-y-10">
          <section>
            <p className="text-lg">
              At <strong>Zelvido</strong>, customer satisfaction is our top priority. If you are not entirely satisfied with your purchase, we are here to help. Please review our policy below regarding returns, refunds, and cancellations.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">1. Cancellations</h2>
            <p className="mb-3">
              You can cancel your order at any time before it has been shipped. 
            </p>
            <ul className="list-disc pl-6 space-y-2 text-gray-300">
              <li>To request a cancellation, please contact our support team immediately via email or phone.</li>
              <li>If the order has already been dispatched from our warehouse, it cannot be canceled. In such cases, you may accept the delivery and initiate a return request instead.</li>
              <li>Once a pre-shipped cancellation is approved, a full refund will be processed to your original payment method.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">2. Returns & Exchanges</h2>
            <p className="mb-3">
              We offer a simple 7-day return and exchange policy for items that meet the following criteria:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-gray-300">
              <li>The item must be unused, unwashed, and in the same condition that you received it.</li>
              <li>It must be returned in its original packaging, including the box, tags, and any accompanying materials.</li>
              <li>Items showing signs of wear, damage, or alterations will not be eligible for a return or exchange.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">3. Damaged or Defective Items</h2>
            <p>
              In the rare event that you receive a damaged, defective, or incorrect product, please notify us within 48 hours of delivery. Share clear images or a short unboxing video highlighting the issue along with your order ID to our email. We will arrange a free replacement or issue a full refund upon verification.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">4. Refund Process</h2>
            <p className="mb-3">
              Once your returned item is received at our facility and undergoes a quality inspection, we will notify you regarding the approval or rejection of your refund.
            </p>
            <ul className="list-disc pl-6 space-y-2 text-gray-300">
              <li><strong>Approved Returns:</strong> The refund will be credited back to your original payment method within 5 to 7 business days.</li>
              <li><strong>Cash on Delivery (COD) Orders:</strong> For orders paid via COD, refunds will be transferred via bank transfer or UPI. You will be requested to provide valid account details securely.</li>
            </ul>
          </section>

          <section className="bg-zinc-900 p-8 rounded-xl border border-zinc-800 mt-12">
            <h2 className="text-2xl font-bold text-white mb-6">5. Contact Our Support Team</h2>
            <p className="mb-4">
              To initiate a cancellation, return, or refund request, please reach out to us using the details below:
            </p>
            <div className="space-y-2 text-gray-300">
              <p><strong className="text-white">Zelvido Care</strong></p>
              <p><strong className="text-white">Email:</strong> <a href="mailto:Zelvidocare@gmail.com" className="hover:text-white transition-colors">Zelvidocare@gmail.com</a></p>
              <p><strong className="text-white">Phone:</strong> <a href="tel:+918269203038" className="hover:text-white transition-colors">+91 82692 03038</a></p>
            </div>
          </section>
        </div>
      </main>
    </div>
        <Footer/>
    </div>
  );
}