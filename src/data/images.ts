// One lookup for every picture in src/assets, by short name ("gen/trap-cover", "real/taxi-erd").
const all = import.meta.glob<{ default: ImageMetadata }>('../assets/**/*.{jpg,jpeg,png,webp,svg}', { eager: true });

export function img(name: string): ImageMetadata {
  const hit = Object.entries(all).find(([path]) => path.replace(/^\.\.\/assets\//, '').replace(/\.[a-z]+$/, '') === name);
  if (!hit) throw new Error(`Image not found: ${name}`);
  return hit[1].default;
}
