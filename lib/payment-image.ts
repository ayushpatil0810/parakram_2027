import sharp from "sharp";
import jsQR from "jsqr";

export async function paymentImage(image: string) {
  try {
    const bytes = Buffer.from(image, "base64");
    if (bytes.length > 2 * 1024 * 1024) return null;
    const source = sharp(bytes, { limitInputPixels: 16_000_000 });
    const meta = await source.metadata();
    if (!["jpeg", "png", "webp"].includes(meta.format) || (meta.pages ?? 1) > 1) return null;
    const { data, info } = await source
      .rotate()
      .resize({ width: 1200, height: 1200, fit: "inside", withoutEnlargement: true })
      .flatten({ background: "#fff" })
      .toColourspace("srgb")
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const code = jsQR(new Uint8ClampedArray(data), info.width, info.height);
    if (!code) return null;
    const uri = new URL(code.data.trim());
    if (uri.protocol !== "upi:" || uri.hostname !== "pay" || !uri.searchParams.get("pa")) return null;
    // Re-encode the submitted artwork without metadata or embedded file contents.
    return await sharp(data, { raw: info }).removeAlpha().png().toBuffer();
  } catch {
    return null;
  }
}
