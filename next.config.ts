import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Affiches des offres, servies par le stockage public de Supabase
    remotePatterns: [
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/job-posters/**" },
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/client-logos/**" },
    ],
  },
  experimental: {
    // CV jusqu'à 5 Mo + champs du formulaire (1 Mo par défaut)
    serverActions: { bodySizeLimit: "6mb" },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
