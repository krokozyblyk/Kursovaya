import React from 'react'
import './AnimatedBackground.css'

export default function AnimatedBackground({ type }) {
  const getItems = () => {
    switch(type) {
      case 'home':
        return Array.from({ length: 20 }, (_, i) => ({
          id: i,
          emoji: ['🦴', '🐾', '🐕', '', ''][i % 5],
          left: Math.random() * 100,
          delay: Math.random() * 15,
          duration: 15 + Math.random() * 20,
          size: 20 + Math.random() * 30
        }))
      case 'catalog':
        return Array.from({ length: 15 }, (_, i) => ({
          id: i,
          emoji: ['', '', '🧸', '🐾'][i % 4],
          left: Math.random() * 100,
          delay: Math.random() * 12,
          duration: 12 + Math.random() * 18,
          size: 15 + Math.random() * 25
        }))
      case 'animals':
        return Array.from({ length: 18 }, (_, i) => ({
          id: i,
          emoji: ['🐕', '🐈', '', '🐰', '🐹', '', '🐾'][i % 7],
          left: Math.random() * 100,
          delay: Math.random() * 15,
          duration: 15 + Math.random() * 25,
          size: 20 + Math.random() * 35
        }))
      case 'cart':
        return Array.from({ length: 12 }, (_, i) => ({
          id: i,
          emoji: ['🛒', '', '🎁', '💰'][i % 4],
          left: Math.random() * 100,
          delay: Math.random() * 10,
          duration: 10 + Math.random() * 15,
          size: 15 + Math.random() * 25
        }))
      case 'profile':
        return Array.from({ length: 10 }, (_, i) => ({
          id: i,
          emoji: ['⭐', '💎', '✨', '🌟'][i % 4],
          left: Math.random() * 100,
          delay: Math.random() * 8,
          duration: 8 + Math.random() * 12,
          size: 15 + Math.random() * 20
        }))
      default:
        return Array.from({ length: 15 }, (_, i) => ({
          id: i,
          emoji: ['🐾', '🦴', '⭐'][i % 3],
          left: Math.random() * 100,
          delay: Math.random() * 10,
          duration: 10 + Math.random() * 15,
          size: 15 + Math.random() * 25
        }))
    }
  }

  const items = getItems()

  return (
    <div className="animated-bg">
      {items.map(item => (
        <div
          key={item.id}
          className="floating-item"
          style={{
            left: `${item.left}%`,
            animationDelay: `${item.delay}s`,
            animationDuration: `${item.duration}s`,
            fontSize: `${item.size}px`
          }}
        >
          {item.emoji}
        </div>
      ))}
    </div>
  )
}
