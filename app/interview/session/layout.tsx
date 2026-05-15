//@ts-nocheck
// client/app/interview/session/layout.tsx
'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function InterviewSessionLayout({ children }) {
  const router = useRouter()
  
  useEffect(() => {
    // Function to request fullscreen
    const enterFullscreen = async () => {
      try {
        if (!document.fullscreenElement) {
          await document.documentElement.requestFullscreen()
        }
      } catch (error) {
        console.error('Failed to enter fullscreen:', error)
      }
    }
    
    // Call immediately when this layout mounts
    enterFullscreen()
    
    // Also handle the case when user refreshes the page
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        enterFullscreen()
      }
    }
    
    document.addEventListener('visibilitychange', handleVisibilityChange)
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])
  
  return <>{children}</>
}