// components/blog/BlogCard.jsx
import Image from 'next/image';
import Link from 'next/link';
import { format, parseISO } from 'date-fns';

export default function BlogCard({ post }) {
  let formattedDate = '';
  try {
    if (post.publishedAt) formattedDate = format(parseISO(post.publishedAt), 'MMM d, yyyy').toUpperCase();
  } catch (e) {}

  return (
    <Link href={`/read-into/${post.slug}`} className="group flex flex-col">
      <div className="relative aspect-[4/3] w-full overflow-hidden border border-[#272930]/20 bg-black/5">
        <Image
          src={post.coverImage}
          alt={post.title}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 bg-[#FFD400] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.1em] text-[#272930] border border-[#272930]/30">
          {post.category}
        </span>
      </div>

      <div className="mt-4 flex flex-col gap-2">
        <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-black/50">
          {formattedDate} · {post.author}
        </p>
        <h3 className="font-['Archivo'] font-extrabold text-lg leading-snug text-black transition group-hover:text-[#B58900]">
          {post.title}
        </h3>
        <p className="text-sm leading-relaxed text-black/60 line-clamp-2">
          {post.excerpt}
        </p>
        <span className="mt-1 text-[11px] font-bold uppercase tracking-[0.15em] text-black underline">
          Read More
        </span>
      </div>
    </Link>
  );
}
