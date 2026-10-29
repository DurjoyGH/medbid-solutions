// components/home/ReadInto/ReadIntoSection.jsx
import { useRef } from 'react';
import { useRouter } from 'next/router';
import SectionTitle from '../shared/SectionTitle';
import CarouselArrow from '../shared/CarouselArrow';
import StoryCard from './StoryCard';
import { blogPosts } from '@/data/blog/blogData';

// NOTE: Previously fetched /api/read-into (the old rigid "philosophy /
// craftsmanship" ReadInto model — see models/ReadInto.js). Now sources from
// the same mock blog data used by the full /read-into blog pages, so this
// teaser strip (shared across Home, Product, Bag, Checkout, Wishlist, Auth
// and Account pages) always reflects the same posts as the blog itself.
export default function ReadIntoSection({ posts }) {
  const scrollerRef = useRef(null);
  const router = useRouter();

  const sourceData = (posts && posts.length > 0)
    ? posts
    : blogPosts.filter((post) => post.status === 'Published').slice(0, 8);

  const stories = sourceData.map((post) => ({
    id: post.id || post._id,
    title: post.title,
    date: post.publishedAt,
    image: post.coverImage || post.image,
    href: `/read-into/${post.slug}`,
  }));

  const handleArrowClick = () => {
    router.push('/read-into');
  };

  return (
    <section id="read-into" className="bg-white px-6 py-20 lg:px-10">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-10 lg:grid-cols-[260px_1fr]">
        <div>
          <SectionTitle
            title="Guides & Specs"
            description="Buying guides, delivery tips and payment explainers."
          />
        </div>

        <div className="relative">
          <div ref={scrollerRef} className="flex gap-6 overflow-x-auto pb-2 theme-scrollbar">
            {stories.map((story) => (
              <StoryCard
                key={story.id}
                title={story.title}
                date={story.date}
                image={story.image}
                href={story.href}
              />
            ))}
            {/* Spacer for right margin to prevent last item from being cut off against the edge */}
            <div className="w-1 flex-shrink-0 lg:w-4" aria-hidden="true" />
          </div>

          <CarouselArrow
            direction="next"
            onClick={handleArrowClick}
            className="absolute right-0 top-[100px] hidden lg:flex lg:right-4 z-10"
          />
        </div>
      </div>
    </section>
  );
}