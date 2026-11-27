
//lib/cloudinary.js

import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Upload image to Cloudinary
 * @param {Buffer} buffer - File buffer
 * @param {string} folder - Folder name (about, products, home-slider, etc.)
 * @returns {Promise<string>} - Secure URL
 */
export async function uploadToCloudinary(buffer, folder) {
  return new Promise((resolve, reject) => {
    cloudinary.uploader.upload_stream(
      { folder: `ateliers/${folder}` },
      (error, result) => {
        if (error) reject(error);
        else resolve(result.secure_url);
      }
    ).end(buffer);
  });
}

// Matches the folder uploadToCloudinary() writes to.
const UPLOAD_ROOT = "ateliers/";

/**
 * The public id of an image this app uploaded, or null for anything else
 * (another account, another site, another folder).
 */
export function publicIdFromUrl(imageUrl) {
  const match = String(imageUrl).match(
    /^https?:\/\/res\.cloudinary\.com\/([^/]+)\/image\/upload\/(?:v\d+\/)?([^?#]+)\.[a-z0-9]+$/i
  );
  if (!match) return null;
  const [, cloudName, publicId] = match;
  return cloudName === process.env.CLOUDINARY_CLOUD_NAME && publicId.startsWith(UPLOAD_ROOT) ? publicId : null;
}

/**
 * Delete image from Cloudinary. Use deleteUnusedImages() (lib/media) unless you
 * know that no record still shows the image.
 * @param {string} imageUrl - Full Cloudinary URL
 * @returns {Promise<boolean>} whether Cloudinary removed it
 */
export async function deleteFromCloudinary(imageUrl) {
  const publicId = publicIdFromUrl(imageUrl);
  if (!publicId) return false;

  try {
    const { result } = await cloudinary.uploader.destroy(publicId);
    if (result !== "ok") console.warn(`Cloudinary did not delete ${publicId}: ${result}`);
    return result === "ok";
  } catch (error) {
    console.error("Cloudinary delete error:", error);
    return false;
  }
}
