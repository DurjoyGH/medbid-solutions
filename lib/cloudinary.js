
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

/**
 * Delete image from Cloudinary
 * @param {string} imageUrl - Full Cloudinary URL
 */
export async function deleteFromCloudinary(imageUrl) {
  try {
    if (!imageUrl || !imageUrl.includes("cloudinary")) return;
    
    const splitUrl = imageUrl.split("/");
    const filename = splitUrl[splitUrl.length - 1].split(".")[0];
    const folder = splitUrl[splitUrl.length - 2];
    const publicId = `chamber/${folder}/${filename}`;

    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error("Cloudinary delete error:", error);
  }
}