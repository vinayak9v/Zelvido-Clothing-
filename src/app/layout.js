import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script"; // <-- 1. Script import kiya
import "./globals.css";
import { Providers } from "./Providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// --- FIX: Viewport Configuration for Payment Gateways ---
// Ye external gateways (jaise PhonePe/Cashfree) ko mobile par zoom ho kar break hone se rokega
export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false, 
};

// Complete SEO & Metadata Configuration
export const metadata = {
  title: {
    default: "Zelvido | Premium Streetwear & Clothing",
    template: "%s | Zelvido" // Ye baaki pages par kaam aayega jaise "Shop | Zelvido"
  },
  description: "Zelvido is a lifestyle clothing brand crafted for those who move with confidence and express themselves fearlessly. Explore our premium collection of streetwear apparel.",
  keywords: ["streetwear", "clothing brand", "oversized t-shirts", "sweatpants", "Zelvido", "premium clothing", "buy clothing online"],
  authors: [{ name: "Zelvido Team" }],
  creator: "Zelvido",

  // Open Graph (For Facebook, WhatsApp, LinkedIn link previews)
  openGraph: {
    type: "website",
    locale: "en_IN", // Indian English locale
    url: "https://www.zelvido.com", // Apni actual domain yahan dalein
    title: "Zelvido | Move Bold. Live Fearless.",
    description: "Step into premium comfort with Zelvido. Explore our exclusive clothing collections today.",
    siteName: "Zelvido",
    images: [
      {
        url: "/og-image.jpg", // Public folder mein ek 1200x630 ki image daal dein
        width: 1200,
        height: 630,
        alt: "Zelvido Premium Clothing",
      },
    ],
  },

  // Twitter Card (For Twitter/X link previews)
  twitter: {
    card: "summary_large_image",
    title: "Zelvido | Premium Streetwear",
    description: "Move Bold. Live Fearless. Explore the new collection by Zelvido.",
    images: ["/og-image.jpg"],
  },

  // Apple Web App styling
  appleWebApp: {
    title: "Zelvido",
    statusBarStyle: "black-translucent",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-black">
        {/* --- 2. Cashfree SDK Script Added Here --- */}
        <Script 
          src="https://sdk.cashfree.com/js/v3/cashfree.js" 
          strategy="lazyOnload" 
        />
        
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}