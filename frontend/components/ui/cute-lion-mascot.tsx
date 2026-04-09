"use client"

import { useState } from "react"

interface CuteLionMascotProps {
  size?: "small" | "medium" | "large"
  variant?: "mascot" | "icon"
}

export default function CuteLionMascot({ size = "medium", variant = "mascot" }: CuteLionMascotProps) {
  const [isHovered, setIsHovered] = useState(false)

  const sizeClasses = {
    small: "w-12 h-12",
    medium: "w-24 h-24",
    large: "w-40 h-40",
  }

  return (
    <div
      className={`${sizeClasses[size]} flex items-center justify-center transition-transform duration-500 ${
        isHovered ? "scale-110" : "scale-100"
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <svg
        viewBox="0 0 200 200"
        className="w-full h-full"
        style={{ filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.3))" }}
      >
        {/* Head */}
        <circle
          cx="100"
          cy="100"
          r="60"
          fill="#D4A574"
          stroke="#8B6F47"
          strokeWidth="2"
          className={isHovered ? "animate-pulse" : ""}
        />

        {/* Mane */}
        <circle cx="100" cy="65" r="50" fill="#C9915C" stroke="#8B6F47" strokeWidth="2" />
        <circle cx="70" cy="65" r="40" fill="#B8804A" stroke="#8B6F47" strokeWidth="1" />
        <circle cx="130" cy="65" r="40" fill="#B8804A" stroke="#8B6F47" strokeWidth="1" />

        {/* Ears */}
        <circle cx="80" cy="45" r="15" fill="#D4A574" stroke="#8B6F47" strokeWidth="1" />
        <circle cx="120" cy="45" r="15" fill="#D4A574" stroke="#8B6F47" strokeWidth="1" />
        <circle cx="80" cy="48" r="8" fill="#F5D5A8" />
        <circle cx="120" cy="48" r="8" fill="#F5D5A8" />

        {/* Eyes */}
        <circle cx="85" cy="95" r="8" fill="#2C1810" />
        <circle cx="115" cy="95" r="8" fill="#2C1810" />
        <circle cx="87" cy="93" r="3" fill="#FFFFFF" className={isHovered ? "animate-pulse" : ""} />
        <circle cx="117" cy="93" r="3" fill="#FFFFFF" className={isHovered ? "animate-pulse" : ""} />

        {/* Nose */}
        <ellipse cx="100" cy="110" rx="6" ry="5" fill="#2C1810" />

        {/* Mouth - cute smile */}
        <path
          d="M 100 110 Q 90 120 85 115"
          stroke="#2C1810"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M 100 110 Q 110 120 115 115"
          stroke="#2C1810"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />

        {/* Whiskers */}
        <line x1="60" y1="100" x2="40" y2="98" stroke="#8B6F47" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="60" y1="110" x2="40" y2="112" stroke="#8B6F47" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="140" y1="100" x2="160" y2="98" stroke="#8B6F47" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="140" y1="110" x2="160" y2="112" stroke="#8B6F47" strokeWidth="1.5" strokeLinecap="round" />

        {/* Blush marks */}
        <circle cx="60" cy="105" r="5" fill="#FF6B9D" opacity="0.6" />
        <circle cx="140" cy="105" r="5" fill="#FF6B9D" opacity="0.6" />
        {/* Body (for larger sizes) */}
    {(size === "large" || size === "medium") && (
      <>
        <ellipse cx="100" cy="160" rx="40" ry="30" fill="#C9915C" stroke="#8B6F47" strokeWidth="2" />
        {/* Arms */}
        <circle cx="70" cy="150" r="12" fill="#D4A574" stroke="#8B6F47" strokeWidth="1" />
        <circle cx="130" cy="150" r="12" fill="#D4A574" stroke="#8B6F47" strokeWidth="1" />
        {/* Paws */}
        <circle cx="65" cy="175" r="10" fill="#D4A574" stroke="#8B6F47" strokeWidth="1" />
        <circle cx="135" cy="175" r="10" fill="#D4A574" stroke="#8B6F47" strokeWidth="1" />
      </>
    )}
  </svg>
</div>
  )
}