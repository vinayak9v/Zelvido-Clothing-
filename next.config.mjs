/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // Admin routes ab proxy (login check) se guzarte hain -- proxy default mein sirf 10MB body
    // buffer karta hai, jo 8 product images ke liye kam pad sakta hai
    proxyClientMaxBodySize: "50mb",
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
       {
        protocol: "https",
        hostname: "viazo.in",
      },
      {
        protocol: "https",
        hostname: "placehold.co",
      },
    ],
  },
};

export default nextConfig;