/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    appDir: true,
  },
  images: {
    domains: ['localhost', 's3.amazonaws.com'],
  },
}

module.exports = nextConfig