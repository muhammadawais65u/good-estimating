import type { MetadataRoute } from "next";
import { business } from "@/content/business";
import { indexable } from "@/lib/seo";
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      ...(indexable
        ? { allow: "/", disallow: ["/dashboard/", "/login/", "/page-editor/", "/page-preview/"] }
        : { disallow: "/" }),
    },
    ...(indexable ? { sitemap: business.url + "/sitemap.xml" } : {}),
  };
}
