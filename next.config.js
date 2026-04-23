/** @type {import('next').NextConfig} */
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
});

const nextConfig = {
  images: {
    // Enable modern image formats with fallbacks
    formats: ["image/avif", "image/webp"],
    
    // Configure responsive image sizes for different devices
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384, 512],
    
    // Configure domains for external images if needed
    domains: [],
    
    // Minimize layout shift with proper sizing
    minimumCacheTTL: 60 * 60 * 24 * 365, // 1 year cache
  },
  
  transpilePackages: ["three"],
  
  // Enable compression
  compress: true,
  
  // Enable SWC minification for better performance
  swcMinify: true,
  
  // Strict mode for better development experience
  reactStrictMode: true,
  
  // Webpack optimizations
  webpack: (config, { isServer, dev }) => {
    // Configure Three.js for proper module resolution
    if (!isServer) {
      config.resolve.alias = {
        ...config.resolve.alias,
        // Use the main Three.js entry point for better compatibility
        'three': 'three',
      };
    }
    
    return config;
  },
};

module.exports = withBundleAnalyzer(nextConfig);
