const PRODUCT_SIDE = 900;
/** Wide photos, such as a banner, need more pixels to stay sharp. */
export const BANNER_SIDE = 1600;

/**
 * Reads a photo chosen on the device and shrinks it, so it fits in the
 * browser's storage until photos go to a real file store.
 */
export async function readPhoto(file: File, maxSide = PRODUCT_SIDE): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.8);
}
