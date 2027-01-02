import type { MetadataRoute } from "next";
import { business, pages } from "@/content/business";
import { customLivePaths } from "@/lib/pages/store";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return [...pages, ...(await customLivePaths())].map((path) => ({
    url: business.url + path,
  }));
}
