// components/home/Blog/BlogSection.jsx — the newest posts on the home page.
import SectionHeader from '@/components/ui/SectionHeader';
import BlogCard from '@/components/blog/BlogCard';

export default function BlogSection({ heading, posts }) {
  if (!posts.length) return null;

  return (
    <section id="blog" aria-labelledby="home-blog-heading" className="pb-8 pt-8 sm:pb-10 sm:pt-12">
      <div className="container-page">
        <SectionHeader title={<span id="home-blog-heading">{heading.title}</span>} description={heading.description} href="/blog" />
        <ul className="no-scrollbar -mx-4 mt-8 flex snap-x snap-mandatory scroll-pl-4 gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:scroll-pl-0 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 lg:grid-cols-4">
          {posts.map((post) => (
            <li key={post.id} className="w-[78%] shrink-0 snap-start sm:w-auto">
              <BlogCard post={post} compact />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
