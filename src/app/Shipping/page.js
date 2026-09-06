import React from 'react';
import Head from 'next/head';
import Navbar from '../../components/components/Navbar';
import Footer from '../../components/components/Footer';

export default function ShippingDeliveryPolicy() {
  return (
  <div>
    <Navbar/>
      <div className="min-h-screen bg-black text-gray-200 font-sans leading-relaxed selection:bg-white selection:text-black">
      <Head>
        <title>Shipping & Delivery Policy | Zelvido</title>
        <meta name="description" content="Shipping and Delivery Policy for Zelvido" />
      </Head>

      <main className="max-w-4xl mx-auto px-6 py-16 md:py-24">
        <h1 className="text-4xl md:text-6xl font-bold text-white mb-2 tracking-tight">
          Shipping & Delivery Policy
        </h1>
        <p className="text-gray-400 mb-10 font-medium">Last Updated: July 4, 2026</p>

        <div className="space-y-10">
          <section>
            <p className="text-lg">
              At <strong>Zelvido</strong>, we are committed to delivering your orders as quickly and safely as possible. This Shipping & Delivery Policy outlines our processing times, shipping costs, and delivery expectations.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">1. Order Processing Time</h2>
            <p className="mb-3">
              All orders are processed within 1 to 2 business days (excluding weekends and holidays) after receiving your order confirmation email. 
            </p>
            <p>
              You will receive another notification when your order has shipped. Please note that during high-volume periods or promotional sales, processing times may be slightly delayed.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">2. Shipping Rates & Estimates</h2>
            <p className="mb-3">
              Shipping charges for your order will be calculated and displayed at checkout. We are pleased to offer the following shipping structure:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-gray-300">
              <li><strong>Standard Shipping:</strong> A flat shipping rate applies to orders below ₹999.</li>
              <li><strong>Free Shipping:</strong> We offer FREE standard shipping on all domestic orders over ₹999.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">3. Delivery Timelines</h2>
            <p className="mb-3">
              Once dispatched, the estimated delivery time depends on your location:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-gray-300">
              <li><strong>Metro Cities:</strong> 2 to 4 business days.</li>
              <li><strong>Rest of India:</strong> 5 to 7 business days.</li>
            </ul>
            <p className="mt-3">
              <em>Note: Delivery delays can occasionally occur due to unforeseen circumstances such as extreme weather, natural disasters, or logistical issues with our courier partners.</em>
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">4. Order Tracking</h2>
            <p>
              When your order has shipped, you will receive an email and SMS notification from us which will include a tracking number and a link to check the status. Please allow up to 24 hours for the tracking portal to update with the latest information.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">5. Incomplete or Incorrect Addresses</h2>
            <p>
              Zelvido is not responsible for orders shipped to incorrect or invalid addresses provided by the customer. If a package is returned to us due to an incorrect or incomplete address, we will contact you for a correction, and additional shipping charges may apply for the re-dispatch.
            </p>
          </section>

          <section className="bg-zinc-900 p-8 rounded-xl border border-zinc-800 mt-12">
            <h2 className="text-2xl font-bold text-white mb-6">6. Contact Us Regarding Your Shipment</h2>
            <p className="mb-4">
              If you haven&apos;t received your order within the estimated delivery time, or if you have any other questions regarding shipping, please contact us with your name and order number:
            </p>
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
  </div>
  );
}