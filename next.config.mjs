/** @type {import('next').NextConfig} */
const minioPort = process.env.MINIO_PORT || "9100";
const nextConfig = {
  output: "standalone",
  images: {
    remotePatterns: [
      { protocol: "http", hostname: "localhost", port: "9000" },
      { protocol: "http", hostname: "localhost", port: "9100" },
      { protocol: "http", hostname: "localhost", port: minioPort },
      { protocol: "https", hostname: "**" },
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "20mb",
    },
  },
};

export default nextConfig;
