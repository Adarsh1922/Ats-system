'use client'
import { useRouter } from 'next/navigation'
import React from 'react'

const StartInterview = () => {
  const router = useRouter()

  const handleStartInterview = () => {
    router.push('/interview/session')
  }

  return (
    <div 
      className='bg-cyan-400 my-52 p-6 rounded-lg hover:cursor-pointer hover:bg-cyan-500 transition-colors'
      onClick={handleStartInterview}
    >
      Start Interview!!
    </div>
  )
}

export default StartInterview