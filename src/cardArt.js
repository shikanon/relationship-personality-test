const images = import.meta.glob("./art/*.webp", {
  eager: true,
  import: "default",
  query: "?inline",
});

export function cardArt(key) {
  return images[`./art/${key}.webp`];
}
