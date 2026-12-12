import type { MetadataRoute } from "next";

// /robots.txt: the whole app is behind sign-in, so crawlers are kept out
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
