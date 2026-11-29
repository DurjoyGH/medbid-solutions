// utils/jsonLd.js — JSON for a <script> tag. "<" is written as <, so text
// such as "</script>" in a product name cannot end the tag and start another.
export const jsonLdString = (data) => JSON.stringify(data).replace(/</g, '\\u003c');
