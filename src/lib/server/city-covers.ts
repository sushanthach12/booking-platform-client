import fs from "node:fs";
import path from "node:path";

import { citySlug } from "@/lib/utils/destinations";

/** Folder (under /public) holding curated city cover photos, named by slug. */
const COVERS_DIR = "cities";
const EXTENSIONS = ["webp", "avif", "jpg", "jpeg", "png"] as const;

const cache = new Map<string, string | null>();

/**
 * Public URL of a curated cover photo for `city` (e.g. /cities/new-delhi.webp),
 * or null when none has been added yet. Server-only: checks the filesystem.
 * Results are cached per process; restart the dev server after adding files.
 */
export function cityCoverUrl(city: string): string | null {
  const slug = citySlug(city);
  if (cache.has(slug)) return cache.get(slug) ?? null;

  const dir = path.join(process.cwd(), "public", COVERS_DIR);
  const match = EXTENSIONS.map((ext) => `${slug}.${ext}`).find((file) =>
    fs.existsSync(path.join(dir, file)),
  );
  const url = match ? `/${COVERS_DIR}/${match}` : null;
  cache.set(slug, url);
  return url;
}
