import { useRef, useEffect, useState } from 'react';
import SectionTitle from '../shared/SectionTitle';
import CarouselArrow from '../shared/CarouselArrow';
import StoryCard from './StoryCard';

export default function ReadIntoSection() {
  const scrollerRef = useRef(null);
  const [stories, setStories] = useState([]);

  useEffect(() => {
    fetch('/api/read-into')
      .then(res => res.json())
      .then(data => {
        let allSections = [];
        if (Array.isArray(data)) {
          data.forEach(page => {
            if (page.sections && page.sections.length > 0) {
              page.sections.forEach((sec, idx) => {
                if (sec.title || sec.image) {
                  allSections.push({
                    id: `${page.slug}-${idx}`,
                    title: sec.title,
                    date: page.updatedAt,
                    image: sec.image,
                    href: `/read-into/${page.slug}`
                  });
                }
              });
            }
          });
        }
        
        setStories(allSections);
      })
      .catch(() => {});
  }, []);

  const scrollByCard = (direction) => {
    const node = scrollerRef.current;
    if (!node) return;
    node.scrollBy({ left: direction === 'next' ? 260 : -260, behavior: 'smooth' });
  };

  return (
    <section id="read-into" className="bg-white px-6 py-20 lg:px-10 border-t-2 border-black">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-10 lg:grid-cols-[260px_1fr]">
        <div>
          <SectionTitle
            title="Guides & Specs"
            description="Wiring notes, maintenance tips and buying guides."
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
          </div>

          <CarouselArrow
            direction="next"
            onClick={() => scrollByCard('next')}
            className="absolute right-0 top-[100px] hidden lg:flex lg:right-4 z-10"
          />
        </div>
      </div>
    </section>
  );
}