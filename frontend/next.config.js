/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  images: {
    domains: ['localhost'], // adicionar domínio de CDN em produção
  },
};

module.exports = nextConfig;
