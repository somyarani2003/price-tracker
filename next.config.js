/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: {
      enabled: true,
    },
  },
  serverExternalPackages: ["mongoose"],
  
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "m.media-amazon.com",
      },
      {
        protocol: "https",
        hostname: "images-na.ssl-images-amazon.com",
      },
      {
        protocol: "https",
        hostname: "amazon.com",
      },
      {
        protocol: "https",
        hostname: "*.amazon.com",
      },
    ],
  },
};

module.exports = nextConfig;
