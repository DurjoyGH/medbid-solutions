// components/blog/BlogCard.jsx — shared by the homepage blog row and /read-into.
import Image from 'next/image';
import Link from 'next/link';
import { formatDate } from '@/utils/format';

function CoverFallback({ title, category }) {
  return (
    <div className="relative flex h-full w-full flex-col justify-end bg-ink p-5 text-white">
      <div>
        {category ? <p className="text-xs font-medium text-signal">{category}</p> : null}
        <p className="mt-1 line-clamp-3 font-display text-lg font-extrabold leading-tight tracking-tight text-white/90">{title}</p>
      </div>
    </div>
  );
}

export default function BlogCard({ post, compact = false }) {
  const date = formatDate(post.publishedAt);
  const href = post.href || `/read-into/${post.slug}`;
  const image = post.coverImage || post.image;

  return (
    <article className="group relative flex h-full flex-col">
      <div className={`relative w-full overflow-hidden rounded-xl bg-mist ${compact ? 'aspect-[16/11]' : 'aspect-[4/3]'}`}>
        {image ? (
          <Image
            src={image}
            alt=""
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <CoverFallback title={post.title} category={post.category} />
        )}
        {image && post.category ? <span className="badge absolute left-3 top-3 bg-signal text-ink">{post.category}</span> : null}
      </div>

      <div className="mt-4 flex flex-1 flex-col">
        <p className="text-[13px] text-ink/55">
          {date}
          {!compact && post.author ? <span> · {post.author}</span> : null}
        </p>
        <h3 className={`mt-1.5 font-display font-extrabold leading-snug tracking-tight text-ink ${compact ? 'line-clamp-2 text-[17px]' : 'text-xl'}`}>
          <Link href={href} className="after:absolute after:inset-0 after:content-[''] group-hover:underline group-hover:decoration-signal group-hover:decoration-2 group-hover:underline-offset-4">
            {post.title || 'Coming Soon'}
          </Link>
        </h3>
        {!compact && post.excerpt ? <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink/65">{post.excerpt}</p> : null}
        {!compact ? <span className="mt-4 text-sm font-semibold text-ink underline decoration-signal decoration-2 underline-offset-4">Read More</span> : null}
      </div>
    </article>
  );
}
