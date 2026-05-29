/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export', // Statik çıktı (HTML/CSS/JS) oluşturur
  images: {
    unoptimized: true, // Cloudflare'de resimlerin yüklenmeme hatasını çözer
  },
  // Eğer projen alt klasördeyse (örn: /board gibi) buraya 'basePath' ekleyebiliriz
};

export default nextConfig;
