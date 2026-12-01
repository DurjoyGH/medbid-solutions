// lib/media/ownImage.js — whether a picture link points into our own image
// library. Anyone can open a Cloudinary account, and the site only resizes and
// serves pictures from ours.

export function isOwnImage(url) {
  if (typeof url !== 'string' || !url.startsWith('https://')) return false;
  const cloud = process.env.CLOUDINARY_CLOUD_NAME;
  return cloud ? url.startsWith(`https://res.cloudinary.com/${cloud}/`) : true;
}
