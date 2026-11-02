// components/home/ReadInto/ReadIntoSection.jsx
import { ChevronLeft, ChevronRight } from 'lucide-react';
import SectionTitle from '../shared/SectionTitle';
import SecondaryButton from '../shared/SecondaryButton';
import StoryCard from './StoryCard';
import useCarousel from '@/hooks/useCarousel';
import { blogPosts } from '@/data/blog/blogData';

export default function ReadIntoSection({ posts }) {
  const sourceData = (posts && posts.length > 0)
    ? posts
    : blogPosts.filter((post) => post.status === 'Published').slice(0, 4);

  const stories = sourceData.slice(0, 4).map((post) => ({
    id: post.id || post._id,
    title: post.title,
    date: post.publishedAt,
    image: post.coverImage || post.image,
    href: `/read-into/${post.slug}`,
  }));

  const {
    emblaRef,
    scrollPrev,
    scrollNext,
    canScrollPrev,
    canScrollNext,
    selectedIndex,
  } = useCarousel({
    align: 'start',
    containScroll: 'trimSnaps',
    loop: false,
  });

  return (
    <section id="read-into" className="bg-white px-6 py-20 lg:px-10">
      <div className="mx-auto max-w-[1440px]">
        {/* Header like other sections */}
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-baseline sm:justify-between">
          <SectionTitle
            eyebrow="Read & Learn"
            title="Guides & Specs"
            description="Buying guides, delivery tips and payment explainers."
          />
          <SecondaryButton href="/read-into">View All</SecondaryButton>
        </div>

        {/* Mobile Slide View: 1 blog per screen with (< >) controls and touch swipe */}
        <div className="mt-8 block sm:hidden">
          <div className="relative">
            <div ref={emblaRef} className="overflow-hidden">
              <div className="flex">
                {stories.map((story) => (
                  <div key={story.id} className="min-w-0 flex-[0_0_100%]">
                    <StoryCard
                      title={story.title}
                      date={story.date}
                      image={story.image}
                      href={story.href}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Overlay Navigation Arrows (< >) on the card image */}
            <button
              type="button"
              onClick={scrollPrev}
              disabled={!canScrollPrev}
              aria-label="Previous story"
              className="absolute left-2 top-[120px] -translate-y-1/2 z-10 flex h-10 w-10 items-center justify-center border border-black/20 bg-white/95 text-black shadow-md transition hover:bg-[#272930] hover:text-[#FFD400] disabled:opacity-0 disabled:pointer-events-none"
            >
              <ChevronLeft size={20} strokeWidth={2.2} />
            </button>
            <button
              type="button"
              onClick={scrollNext}
              disabled={!canScrollNext}
              aria-label="Next story"
              className="absolute right-2 top-[120px] -translate-y-1/2 z-10 flex h-10 w-10 items-center justify-center border border-black/20 bg-white/95 text-black shadow-md transition hover:bg-[#272930] hover:text-[#FFD400] disabled:opacity-0 disabled:pointer-events-none"
            >
              <ChevronRight size={20} strokeWidth={2.2} />
            </button>
          </div>

          {/* Bottom (< >) slide indicator bar */}
          <div className="mt-4 flex items-center justify-between border-t border-black/10 pt-3">
            <button
              type="button"
              onClick={scrollPrev}
              disabled={!canScrollPrev}
              className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-widest text-black/70 hover:text-black disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronLeft size={14} strokeWidth={2.5} /> Prev
            </button>

            <div className="flex items-center gap-1.5">
              {stories.map((_, idx) => (
                <span
                  key={idx}
                  className={`h-1.5 rounded-full transition-all duration-200 ${
                    idx === selectedIndex ? 'w-6 bg-[#FFD400]' : 'w-1.5 bg-black/20'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={scrollNext}
              disabled={!canScrollNext}
              className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-widest text-black/70 hover:text-black disabled:opacity-30 disabled:cursor-not-allowed"
            >
              Next <ChevronRight size={14} strokeWidth={2.5} />
            </button>
          </div>
        </div>

        {/* Desktop View: Clean 4-column Grid */}
        <div className="mt-10 hidden sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stories.map((story) => (
            <StoryCard
              key={story.id}
              title={story.title}
              date={story.date}
              image={story.image}
              href={story.href}
            />
          ))}
        </div>
      </div>
    </section>
  );
}