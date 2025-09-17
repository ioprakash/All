import Link from 'next/link'

interface Post {
  id: string
  title: string
  slug: string
  excerpt: string
  featuredImage?: string
  publishedAt: string
  author: { username: string }
  category?: { name: string, slug: string }
}

interface HeroSectionProps {
  posts: Post[]
}

export default function HeroSection({ posts }: HeroSectionProps) {
  if (!posts.length) return null

  const [mainPost, ...sidePosts] = posts

  return (
    <section className="mb-12">
      <div className="newspaper-grid h-96">
        {/* Main hero article */}
        <article className="hero-article relative overflow-hidden rounded-lg bg-gray-800">
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent z-10" />
          <div className="absolute bottom-0 left-0 right-0 p-6 z-20 text-white">
            {mainPost.category && (
              <span className="category-badge mb-2">{mainPost.category.name}</span>
            )}
            <h2 className="text-3xl font-bold mb-2 font-serif">{mainPost.title}</h2>
            <p className="text-gray-200 mb-2">{mainPost.excerpt}</p>
            <div className="text-sm text-gray-300">
              By {mainPost.author.username} • {new Date(mainPost.publishedAt).toLocaleDateString()}
            </div>
          </div>
          <Link href={`/posts/${mainPost.slug}`} className="absolute inset-0 z-30" />
        </article>

        {/* Side articles */}
        {sidePosts.slice(0, 4).map((post, index) => (
          <article key={post.id} className="article-card">
            <div className="p-4">
              {post.category && (
                <span className="category-badge mb-2">{post.category.name}</span>
              )}
              <h3 className="font-bold mb-2 font-serif text-lg leading-tight">
                <Link href={`/posts/${post.slug}`} className="hover:text-accent">
                  {post.title}
                </Link>
              </h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">
                {post.excerpt}
              </p>
              <div className="text-xs text-gray-500">
                {new Date(post.publishedAt).toLocaleDateString()}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}