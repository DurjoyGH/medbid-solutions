// components/home/ReadInto/ReadIntoSection.jsx
import SectionHeader from '@/components/ui/SectionHeader';
import BlogCard from '@/components/blog/BlogCard';
import { blogPosts } from '@/data/blog/blogData';

export default function ReadIntoSection({ posts }) {
  const sourceData = posts && posts.length > 0 ? posts : blogPosts.filter((post) => post.status === 'Published').slice(0, 4);
  const stories = sourceData.slice(0, 4).map((post) => ({
    id: post.id || post._id,
    title: post.title,
    publishedAt: post.publishedAt,
    coverImage: post.coverImage || post.image,
    category: post.category,
    href: `/read-into/${post.slug}`,
  }));

  if (!stories.length) return null;

  return (
    <section id="read-into" aria-labelledby="read-into-heading" className="py-16 sm:py-20">
      <div className="container-page">
        <SectionHeader title={<span id="read-into-heading">Guides & Specs</span>} description="Buying guides, delivery tips and payment explainers." href="/read-into" />
        <ul className="no-scrollbar -mx-4 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 lg:grid-cols-4">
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
