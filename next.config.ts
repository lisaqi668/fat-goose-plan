/** @type {import('next').NextConfig} */
const nextConfig = {
  // 告诉 Next.js 不要打包这些包，避免找不到文件的错误
  serverExternalPackages: ['prisma', '@prisma/client'],
};

export default nextConfig;