'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Header from '../../components/Header'
import Link from 'next/link'

interface Post {
  id: string
  title: string
  slug: string
  content: string
  excerpt: string
  publishedAt: string
  author: { username: string }
  category?: { name: string, slug: string }
}

export default function PostPage() {
  const params = useParams()
  const [post, setPost] = useState<Post | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (params.slug) {
      fetchPost(params.slug as string)
    }
  }, [params.slug])

  const fetchPost = async (slug: string) => {
    try {
      const response = await fetch(`http://localhost:3001/api/posts/${slug}`)
      if (response.ok) {
        const data = await response.json()
        setPost(data)
      }
    } catch (error) {
      console.error('Failed to fetch post:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">Loading...</div>
        </div>
      </div>
    )
  }

  if (!post) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Post Not Found</h1>
            <Link href="/" className="text-accent hover:underline">
              Return to Homepage
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <article className="max-w-4xl mx-auto">
          <header className="mb-8">
            {post.category && (
              <span className="category-badge mb-4">{post.category.name}</span>
            )}
            <h1 className="text-4xl font-bold font-serif mb-4 leading-tight">
              {post.title}
            </h1>
            <div className="flex items-center text-gray-600 dark:text-gray-400 text-sm">
              <span>By {post.author.username}</span>
              <span className="mx-2">•</span>
              <time>{new Date(post.publishedAt).toLocaleDateString()}</time>
            </div>
          </header>

          <div className="prose prose-lg max-w-none dark:prose-invert">
            <p className="text-xl text-gray-700 dark:text-gray-300 mb-6 font-medium">
              {post.excerpt}
            </p>
            <div className="whitespace-pre-wrap leading-relaxed">
              {post.content}
            </div>
          </div>

          <footer className="mt-12 pt-8 border-t border-gray-200 dark:border-gray-700">
            <Link href="/" className="btn-primary">
              Back to Home
            </Link>
          </footer>
        </article>
      </main>
    </div>
  )
}