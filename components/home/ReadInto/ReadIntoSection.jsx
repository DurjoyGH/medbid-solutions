// components/home/ReadInto/ReadIntoSection.jsx
import SectionHeader from '@/components/ui/SectionHeader';
import BlogCard from '@/components/blog/BlogCard';

export default function ReadIntoSection({ heading, posts }) {
  const stories = posts.map((post) => ({ ...post, href: `/read-into/${post.slug}` }));

  if (!stories.length) return null;

  return (
    <section id="read-into" aria-labelledby="read-into-heading" className="pb-8 pt-8 sm:pb-10 sm:pt-12">
      <div className="container-page">
        <SectionHeader title={<span id="read-into-heading">{heading.title}</span>} description={heading.description} href="/read-into" />
        <ul className="no-scrollbar -mx-4 mt-8 flex snap-x snap-mandatory scroll-pl-4 gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:scroll-pl-0 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 lg:grid-cols-4">
          {stories.map((story) => (
            <li key={story.id} className="w-[78%] shrink-0 snap-start sm:w-auto">
              <BlogCard post={story} compact />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
