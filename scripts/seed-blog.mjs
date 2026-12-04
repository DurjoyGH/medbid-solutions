// Imports blog posts from a JSON file into the database (MONGODB_URI from .env).
//
//   npm run seed-blog -- posts.json --dry-run   check the file, change nothing
//   npm run seed-blog -- posts.json             import (asks first)
//   npm run seed-blog -- posts.json --yes       import without asking
//
// The file is a list of posts: { title, slug?, category, author?, publishedAt: "YYYY-MM-DD",
// status: "Draft" | "Published", coverImage, excerpt, sections: [{ title, content, image }],
// closingText?, seoTitle?, seoDescription? }. Every post is checked with the same rules as the
// admin screen. A post whose web address already exists is left as it is, so running twice is safe.
import fs from 'node:fs';
import readline from 'node:readline/promises';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import BlogPost from '../models/BlogPost.js';
import { BLOG_CATEGORIES, BLOG_LIMITS, parseBlogInput, publishErrors } from '../lib/blog/schema.js';
import { slugify } from '../lib/utils/slugify.js';
import { startOfDay } from '../utils/dhakaDay.js';

dotenv.config({ quiet: true });

const stop = (message) => {
  console.error(`STOPPED: ${message}`);
  process.exit(1);
};

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const assumeYes = args.includes('--yes');
const file = args.find((arg) => !arg.startsWith('--'));
if (!file) stop('Give the JSON file to import: npm run seed-blog -- posts.json');
if (!process.env.MONGODB_URI) stop('MONGODB_URI is not set (see .env).');

let list;
try {
  list = JSON.parse(fs.readFileSync(file, 'utf8'));
} catch (err) {
  stop(`Could not read ${file}: ${err.message}`);
}
if (!Array.isArray(list) || list.length === 0) stop('The file must hold a list of posts.');

// Check everything before writing anything.
const secureLink = (url) => url.startsWith('https://');
const posts = [];
const problems = [];
const seen = new Set();
list.forEach((item, index) => {
  const name = `Post ${index + 1}${item?.title ? ` ("${item.title}")` : ''}`;
  const { values, errors } = parseBlogInput({ ...item, publishedDay: item?.publishedAt }, { allowImage: secureLink });
  const slug = values.slug || slugify(values.title || '').slice(0, BLOG_LIMITS.slug);
  if (!values.title) errors.title = errors.title || 'No title.';
  if (!values.category) errors.category = errors.category || `Category must be one of: ${BLOG_CATEGORIES.join(', ')}.`;
  if (!values.publishedDay) errors.publishedDay = errors.publishedDay || 'No date.';
  if (!slug) errors.slug = 'No web address can be made from the title.';
  if (seen.has(slug)) errors.slug = `The web address "${slug}" appears twice in the file.`;
  seen.add(slug);
  if (values.status === 'Published') Object.assign(errors, publishErrors(values));
  if (Object.keys(errors).length) {
    problems.push(`${name}: ${Object.values(errors).join(' ')}`);
    return;
  }
  const { publishedDay, ...fields } = values;
  posts.push({ ...fields, slug, publishedAt: startOfDay(new Date(`${publishedDay}T12:00:00+06:00`)) });
});
if (problems.length) stop(`Nothing was imported.\n- ${problems.join('\n- ')}`);

try {
  await mongoose.connect(process.env.MONGODB_URI);
} catch (err) {
  stop(`Could not connect to the database: ${err.message}`);
}

try {
  const { host, name } = mongoose.connection;
  const existing = new Set((await BlogPost.find({ slug: { $in: posts.map((p) => p.slug) } }, 'slug').lean()).map((p) => p.slug));
  const fresh = posts.filter((p) => !existing.has(p.slug));

  console.log(`Database: ${name} on ${host}`);
  console.log(`In the file: ${posts.length}. Already there: ${existing.size}. To import: ${fresh.length}.`);
  fresh.forEach((p) => console.log(`  + ${p.slug} (${p.status})`));

  if (!fresh.length || dryRun) {
    console.log(dryRun ? 'Dry run: nothing was changed.' : 'Nothing to do.');
  } else {
    let go = assumeYes;
    if (!go) {
      const ask = readline.createInterface({ input: process.stdin, output: process.stdout });
      go = (await ask.question('Import these into this database? Type yes: ')).trim().toLowerCase() === 'yes';
      ask.close();
    }
    if (!go) {
      console.log('Cancelled: nothing was changed.');
    } else {
      await BlogPost.createIndexes();
      await BlogPost.insertMany(fresh);
      console.log(`Imported ${fresh.length} post${fresh.length === 1 ? '' : 's'}.`);
    }
  }
} catch (err) {
  console.error(`STOPPED: ${err.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
