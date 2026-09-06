import React from 'react';
import Head from 'next/head';
import Navbar from '../../components/components/Navbar';
import Footer from '../../components/components/Footer';

export default function ReturnExchangePolicy() {
  return (
    <div>
        <Navbar/>
        <div className="min-h-screen bg-black text-gray-200 font-sans leading-relaxed selection:bg-white selection:text-black">
      <Head>
        <title>Return & Exchange Policy | Zelvido</title>
        <meta name="description" content="Return and Exchange Policy for Zelvido" />
      </Head>

      <main className="max-w-4xl mx-auto px-6 py-16 md:py-24">
        <h1 className="text-4xl md:text-6xl font-bold text-white mb-2 tracking-tight">
          Return & Exchange Policy
        </h1>
        <p className="text-gray-400 mb-10 font-medium">Last Updated: July 4, 2026</p>

        <div className="space-y-10">
          <section>
            <p className="text-lg">
              At <strong>Zelvido</strong>, we want you to love what you ordered. If something is not right, let us know. We offer a hassle-free return and exchange process to ensure your complete satisfaction.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">1. Easy 7-Day Returns & Exchanges</h2>
            <p className="mb-3">
              We offer a simple 7-day return and exchange policy from the date of delivery. To be eligible for a return or exchange:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-gray-300">
              <li>The item must be unused, unwashed, and in the exact condition that you received it.</li>
              <li>The item must be in its original packaging with all tags, labels, and accessories attached.</li>
              <li>Proof of purchase (order number or receipt) is required.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">2. Non-Returnable Items</h2>
            <p className="mb-3">
              Please note that certain items cannot be returned or exchanged for hygiene and safety reasons, including:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-gray-300">
              <li>Gift cards.</li>
              <li>Items purchased during final clearance sales.</li>
              <li>Products that show clear signs of wear, misuse, or alteration.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">3. 1-Year Warranty</h2>
            <p>
              Zelvido stands behind the quality of its products. We offer a <strong>1-Year Warranty</strong> on all products covering manufacturing defects. If you experience a structural or manufacturing issue within one year of purchase, please contact our support team with your order details and photos of the defect for a warranty claim assessment. Note that this warranty does not cover standard wear and tear or damages caused by improper care.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">4. How to Initiate a Return or Exchange</h2>
            <p className="mb-3">
              To start a return or exchange, please follow these steps:
            </p>
            <ol className="list-decimal pl-6 space-y-2 text-gray-300">
              <li>Contact our customer care team via email or phone within 7 days of receiving your order.</li>
              <li>Provide your order number and the reason for the return/exchange. If the item is defective, please include clear photographs.</li>
              <li>Once approved, we will schedule a reverse pickup or provide you with instructions on how to ship the item back to us.</li>
              <li>After we receive and inspect the returned item, we will process your refund or dispatch your replacement exchange.</li>
            </ol>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">5. Refunds</h2>
            <p>
              Once your return is received and inspected, we will send you an email to notify you that we have received your returned item. If approved, your refund will be processed, and a credit will automatically be applied to your original method of payment within 5 to 7 business days.
            </p>
          </section>

          <section className="bg-zinc-900 p-8 rounded-xl border border-zinc-800 mt-12">
            <h2 className="text-2xl font-bold text-white mb-6">6. Contact Us</h2>
            <p className="mb-4">
              If you have any questions about our return, exchange, or warranty policies, please get in touch:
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