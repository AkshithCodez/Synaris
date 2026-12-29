import sharp from "sharp";
export const maxFile = 750000;
export const poses = ["front", "side", "rear", "other"];
export function allowedName(name: string) {
  return /^\d{4}-\d\d-\d\d_(front|side|rear|other)_[a-f0-9-]{36}\.jpg$/.test(
    name,
  );
}
export async function cleanPhoto(file: File) {
  if (
    file.size <= 0 ||
    file.size > maxFile ||
    !["image/jpeg", "image/png", "image/webp"].includes(file.type)
  )
    throw Error("Invalid file");
  const image = sharp(Buffer.from(await file.arrayBuffer()), {
    limitInputPixels: 16000000,
    failOn: "warning",
  });
  const meta = await image.metadata();
  if (
    !["jpeg", "png", "webp"].includes(meta.format) ||
    "image/" + meta.format !== file.type ||
    (meta.pages ?? 1) !== 1
  )
    throw Error("Invalid image");
  const data = await image
    .rotate()
    .resize({
      width: 1400,
      height: 1400,
      fit: "inside",
      withoutEnlargement: true,
    })
    .jpeg({ quality: 82 })
    .toBuffer();
  if (data.length > 2000000) throw Error("Image too large");
  return data;
}
