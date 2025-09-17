'use client'

import { useState } from 'react'
import Link from 'next/link'

export default function Header() {
  const [darkMode, setDarkMode] = useState(false)

  const toggleDarkMode = () => {
    setDarkMode(!darkMode)
    document.documentElement.classList.toggle('dark')
  }

  return (
    <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
      <div className="container mx-auto px-4">
        {/* Top bar */}
        <div className="flex justify-between items-center py-2 text-sm border-b border-gray-100 dark:border-gray-800">
          <div className="flex space-x-4">
            <span>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </div>
          <div className="flex items-center space-x-4">
            <button onClick={toggleDarkMode} className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-800">
              {darkMode ? '☀️' : '🌙'}
            </button>
            <Link href="/admin" className="hover:text-accent">Admin</Link>
          </div>
        </div>

        {/* Main header */}
        <div className="py-6">
          <div className="text-center">
            <h1 className="text-4xl font-bold font-serif mb-2">The Daily Herald</h1>
            <p className="text-gray-600 dark:text-gray-400">Your trusted source for news and insights</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="py-4">
          <ul className="flex justify-center space-x-8 text-sm uppercase tracking-wide">
            <li><Link href="/" className="hover:text-accent">Home</Link></li>
            <li><Link href="/category/politics" className="hover:text-accent">Politics</Link></li>
            <li><Link href="/category/business" className="hover:text-accent">Business</Link></li>
            <li><Link href="/category/technology" className="hover:text-accent">Technology</Link></li>
            <li><Link href="/category/sports" className="hover:text-accent">Sports</Link></li>
            <li><Link href="/search" className="hover:text-accent">Search</Link></li>
          </ul>
        </nav>
      </div>
    </header>
  )
}