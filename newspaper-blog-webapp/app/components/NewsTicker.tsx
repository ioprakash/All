'use client'

import { useState, useEffect } from 'react'

export default function NewsTicker() {
  const [headlines] = useState([
    "Breaking: Major economic summit concludes with new trade agreements",
    "Technology: AI breakthrough promises revolutionary healthcare advances",
    "Sports: Championship finals set for this weekend",
    "Politics: New legislation passes with bipartisan support"
  ])

  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % headlines.length)
    }, 4000)

    return () => clearInterval(interval)
  }, [headlines.length])

  return (
    <div className="bg-accent text-white py-2 overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="flex items-center">
          <span className="bg-white text-accent px-3 py-1 text-sm font-bold uppercase mr-4 flex-shrink-0">
            Breaking News
          </span>
          <div className="flex-1 overflow-hidden">
            <div 
              className="flex transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(-${currentIndex * 100}%)` }}
            >
              {headlines.map((headline, index) => (
                <div key={index} className="w-full flex-shrink-0">
                  <p className="text-sm whitespace-nowrap overflow-hidden text-ellipsis">
                    {headline}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}