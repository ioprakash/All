'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface User {
  id: string
  email: string
  username: string
  role: string
}

export default function AdminDashboard() {
  const [user, setUser] = useState<User | null>(null)
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('token')
    if (!token) {
      window.location.href = '/admin/login'
      return
    }

    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('http://localhost:3001/api/posts?status=all', {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await response.json()
      setPosts(data)
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    window.location.href = '/admin/login'
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Admin Header */}
      <header className="bg-white dark:bg-gray-800 shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                CMS Dashboard
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/" className="text-gray-500 hover:text-gray-700">
                View Site
              </Link>
              <button
                onClick={logout}
                className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Link href="/admin/posts/new" className="bg-blue-600 text-white p-6 rounded-lg hover:bg-blue-700">
              <h3 className="text-lg font-semibold">New Post</h3>
              <p className="text-blue-100">Create a new article</p>
            </Link>
            <Link href="/admin/posts" className="bg-green-600 text-white p-6 rounded-lg hover:bg-green-700">
              <h3 className="text-lg font-semibold">Manage Posts</h3>
              <p className="text-green-100">Edit existing posts</p>
            </Link>
            <Link href="/admin/categories" className="bg-purple-600 text-white p-6 rounded-lg hover:bg-purple-700">
              <h3 className="text-lg font-semibold">Categories</h3>
              <p className="text-purple-100">Organize content</p>
            </Link>
            <Link href="/admin/comments" className="bg-orange-600 text-white p-6 rounded-lg hover:bg-orange-700">
              <h3 className="text-lg font-semibold">Comments</h3>
              <p className="text-orange-100">Moderate discussions</p>
            </Link>
          </div>

          {/* Recent Posts */}
          <div className="bg-white dark:bg-gray-800 shadow rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Posts</h2>
            </div>
            <div className="p-6">
              {posts.length === 0 ? (
                <p className="text-gray-500">No posts yet. Create your first post!</p>
              ) : (
                <div className="space-y-4">
                  {posts.slice(0, 5).map((post: any) => (
                    <div key={post.id} className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-700">
                      <div>
                        <h3 className="font-medium text-gray-900 dark:text-white">{post.title}</h3>
                        <p className="text-sm text-gray-500">
                          {post.status} • {new Date(post.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <Link
                        href={`/admin/posts/${post.id}/edit`}
                        className="text-blue-600 hover:text-blue-800 text-sm"
                      >
                        Edit
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}