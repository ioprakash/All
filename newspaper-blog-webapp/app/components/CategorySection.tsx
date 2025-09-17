import Link from 'next/link'

interface Post {
  id: string
  title: string
  slug: string
  excerpt: string
  publishedAt: string
  author: { username: string }
  category?: { name: string, slug: string }
}

interface CategorySectionProps {
  posts: Post[]
}

export default function CategorySection({ posts }: CategorySectionProps) {
  const categories = ['Politics', 'Business', 'Technology', 'Sports']
  
  const getPostsByCategory = (categoryName: string) => {
    return posts.filter(post => 
      post.category?.name.toLowerCase() === categoryName.toLowerCase()
    ).slice(0, 3)
  }

  return (
    <section className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
      {categories.map(category => {
        const categoryPosts = getPostsByCategory(category)
        
        return (
          <div key={category} className="space-y-4">
            <div className="border-b-2 border-accent pb-2">
              <h2 className="text-xl font-bold font-serif uppercase tracking-wide">
                <Link href={`/category/${category.toLowerCase()}`} className="hover:text-accent">
                  {category}
                </Link>
              </h2>
            </div>
            
            <div className="space-y-4">
              {categoryPosts.map((post, index) => (
                <article key={post.id} className={index === 0 ? 'pb-4 border-b border-gray-200 dark:border-gray-700' : ''}>
                  <h3 className={`font-bold font-serif mb-2 ${index === 0 ? 'text-lg' : 'text-base'}`}>
                    <Link href={`/posts/${post.slug}`} className="hover:text-accent">
                      {post.title}
                    </Link>
                  </h3>
                  {index === 0 && (
                    <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">
                      {post.excerpt}
                    </p>
                  )}
                  <div className="text-xs text-gray-500">
                    {new Date(post.publishedAt).toLocaleDateString()}
                  </div>
                </article>
              ))}
              
              {categoryPosts.length === 0 && (
                <p className="text-gray-500 text-sm">No articles in this category yet.</p>
              )}
            </div>
            
            <Link 
              href={`/category/${category.toLowerCase()}`}
              className="text-accent text-sm hover:underline block"
            >
              View all {category} →
            </Link>
          </div>
        )
      })}
    </section>
  )
}