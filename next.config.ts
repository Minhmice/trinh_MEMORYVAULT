import type { NextConfig } from "next";

type RemotePattern = {
  protocol: "http" | "https";
  hostname: string;
  pathname: string;
};

const SUPABASE_STORAGE_PUBLIC_PATH = "/storage/v1/object/public/**";

/** Custom domain for public storage URLs when it differs from NEXT_PUBLIC_SUPABASE_URL. */
const SUPABASE_STORAGE_HOST_FALLBACK = "supabase-trinhday.minhmice.com";

function supabaseStoragePatterns(hostname: string): RemotePattern[] {
  return (["https", "http"] as const).map((protocol) => ({
    protocol,
    hostname,
    pathname: SUPABASE_STORAGE_PUBLIC_PATH,
  }));
}

function supabaseEnvHostname(): string | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) return null;
  try {
    return new URL(url).hostname;
  } catch {
    return null;
  }
}

function supabaseRemotePatterns(): RemotePattern[] {
  const patterns: RemotePattern[] = [];
  const seen = new Set<string>();

  const add = (hostname: string) => {
    if (seen.has(hostname)) return;
    seen.add(hostname);
    patterns.push(...supabaseStoragePatterns(hostname));
  };

  const envHost = supabaseEnvHostname();
  if (envHost) add(envHost);

  if (!seen.has(SUPABASE_STORAGE_HOST_FALLBACK)) {
    add(SUPABASE_STORAGE_HOST_FALLBACK);
  }

  return patterns;
}

const supabasePatterns = supabaseRemotePatterns();

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: "500mb",
    },
    proxyClientMaxBodySize: "500mb",
  },
  async redirects() {
    return [
      { source: "/write", destination: "/", permanent: false },
      { source: "/write/:personId", destination: "/", permanent: false },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "picsum.photos",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "**.picsum.photos",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "fastly.picsum.photos",
        pathname: "/**",
      },
      ...supabasePatterns,
    ],
  },
};

export default nextConfig;
