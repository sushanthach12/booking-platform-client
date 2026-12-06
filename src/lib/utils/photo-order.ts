import type { IImageUploadMetadata } from "@/domain/entities/become-host.entity";

/**
 * Builds the photo payload in the order the host arranged it: `urls[0]` is
 * the cover. Metadata captured at upload time is kept where we have it;
 * photos that already existed (draft resume, edit page) get a minimal stub.
 * Duplicate URLs are dropped, and `displayOrder`/`isPrimary` are rewritten
 * so exactly one photo is primary.
 */
export function buildOrderedPhotos(
  urls: string[],
  uploaded: IImageUploadMetadata[],
  max: number,
): IImageUploadMetadata[] {
  const byUrl = new Map(uploaded.map((img) => [img.url, img]));
  return [...new Set(urls)].slice(0, max).map((url, i) => ({
    ...(byUrl.get(url) ?? { url }),
    url,
    displayOrder: i,
    isPrimary: i === 0,
  }));
}
