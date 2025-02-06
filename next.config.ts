import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: '/',
        destination: '/accueil',
        permanent: true, // permanent redirect (301)
      },
    ];
  },
};

export default nextConfig;
