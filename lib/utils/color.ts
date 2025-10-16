import ColorThief from "colorthief";

export async function extractDominantColors(imageUrl: string, colorCount = 5) {
  const img = await loadImage(imageUrl);
  const colorThief = new ColorThief();
  const palette = colorThief.getPalette(img, colorCount);
  return palette.map((rgb) => `rgb(${rgb.join(", ")})`);
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to load image"));
    img.src = src;
  });
}
