/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    serverComponentsExternalPackages: ["@electric-sql/pglite", "pg", "firebase-admin"],
    outputFileTracingIncludes: {
      "*": ["./migrations/**"],
    },
  },
};

export default nextConfig;
