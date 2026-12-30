// The home page photo, as ready-made files the browser may keep (see the /images/hero header in next.config.js), so the
// server never has to compress it while a visitor waits. New photo: use new file names, they are cached for a year.
const DIR = '/images/hero/port-sunset-v4';

export const heroImage = {
  src: `${DIR}-1672.webp`,
  loader: ({ width }: { src: string; width: number }) => `${DIR}-${width <= 828 ? 828 : width <= 1200 ? 1200 : 1672}.webp`,
  // Both heroes (phone and desktop) are in the page, so they share the same sizes: one download
  sizes: '(min-width: 768px) 100vw, (min-width: 640px) 62vw, 100vw',
  // Tiny copy of the photo, shown blurred at once while the real one loads
  placeholder: 'blur' as const,
  blurDataURL: 'data:image/webp;base64,UklGRnwAAABXRUJQVlA4IHAAAABQAgCdASoQAAkAAsBMJbACdH8AGEjofI+B3wAA/mjDyMtSsjCsYTXp5hD8GSXJqTvWMpsKVURcYWNlEz4LzJPOVIET0skEfYoLfEfpmy1z0QiPLiW1eyfgOC18C4CjJnOA6tazNjC9iWb2Oz4ygAAA',
};
