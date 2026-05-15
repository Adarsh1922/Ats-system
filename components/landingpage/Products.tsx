'use client'

import Image from 'next/image'
import React from 'react'
import { FaChevronRight } from 'react-icons/fa'
import { useInView } from '@/app/hooks/useInView'

const Products = () => {
    const { ref: headerRef, isInView: headerInView } = useInView()
    const { ref: block1Ref, isInView: block1InView } = useInView()
    const { ref: block2Ref, isInView: block2InView } = useInView()
    const { ref: block3Ref, isInView: block3InView } = useInView()

    return (
        <div className="min-h-screen flex flex-col items-center justify-center text-white p-8 overflow-x-hidden">
            {/* Header */}
            <h1
                ref={headerRef}
                className={`text-4xl bg-gradient-to-r text-transparent bg-clip-text from-blue-600 to-cyan-400 lg:text-6xl font-bold mb-16 text-center w-[70vw] opacity-0 ${headerInView ? 'animate-slide-left' : ''
                    }`}
            >
                Your AI-Powered Interview Journey in 3 Simple Steps
            </h1>

            {/* First Block - Resume Upload */}
            <div ref={block1Ref} className='w-[80vw] flex flex-col lg:flex-row justify-between items-center my-16 rounded-xl p-6'>
                <div className='flex flex-col space-y-6 justify-evenly lg:items-start items-center lg:w-[60%]'>
                    {/* Image for smaller devices */}
                    <div className={`opacity-0 lg:hidden w-full flex items-center justify-center ${block1InView ? 'animate-slide-right [animation-delay:200ms]' : ''}`}>
                        <Image
                            className='rounded-xl w-full max-w-[400px] shadow-2xl border border-gray-200' 
                            src='/images/step1-resume.png' 
                            alt='Upload Resume Step' 
                            height={360} 
                            width={300}
                        />
                    </div>
                    <div className={`flex items-center gap-3 opacity-0 ${block1InView ? 'animate-slide-left' : ''}`}>
                        <div className="bg-gradient-to-r from-blue-600 to-cyan-400 text-white rounded-full w-12 h-12 flex items-center justify-center text-xl font-bold shadow-lg">
                            1
                        </div>
                        <h1 className='text-3xl font-bold text-[#0D1117]'>
                            Upload Your Resume
                        </h1>
                    </div>
                    <p className={`text-lg w-full text-center lg:text-left text-gray-600 opacity-0 ${block1InView ? 'animate-slide-left [animation-delay:200ms]' : ''}`}>
                        Start by uploading your professional resume in PDF format. Our AI will parse and analyze your skills, experience, and qualifications to create personalized interview questions tailored to your background.
                    </p>
                    <div className={`flex flex-row items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-500 w-fit p-3 rounded-lg opacity-0 hover:from-blue-700 hover:to-cyan-600 transition-all shadow-lg ${block1InView ? 'animate-slide-bottom [animation-delay:400ms]' : ''}`}>
                        <button className='p-2 rounded-lg text-center font-bold w-full flex items-center justify-center text-white'>
                            Start Your Interview Prep
                        </button>
                        <FaChevronRight className='text-white' />
                    </div>
                </div>

                {/* Image for larger devices */}
                <div className={`hidden lg:block opacity-0 ${block1InView ? 'animate-slide-right [animation-delay:200ms]' : ''}`}>
                    <Image 
                        src='/images/step1-resume.png' 
                        alt='Upload Resume Step' 
                        height={560} 
                        width={500} 
                        className='rounded-xl shadow-2xl border border-gray-200' 
                    />
                </div>
            </div>

            {/* Second Block - Job Description */}
            <div ref={block2Ref} className='w-[80vw] flex flex-col lg:flex-row justify-between items-center my-16 rounded-xl p-6'>
                {/* Image Container */}
                <div className={`opacity-0 w-full lg:w-1/2 flex items-center justify-center ${block2InView ? 'animate-slide-left [animation-delay:200ms]' : ''}`}>
                    <Image 
                        className='rounded-xl w-full max-w-[500px] shadow-2xl border border-gray-200' 
                        src='/images/step2-jd.png' 
                        alt='Job Description Step' 
                        height={460} 
                        width={400}
                    />
                </div>

                {/* Text Container */}
                <div className='flex flex-col items-center lg:items-start justify-evenly lg:w-1/2 space-y-6 mt-10 lg:mt-0'>
                    <div className={`flex items-center gap-3 opacity-0 ${block2InView ? 'animate-slide-right' : ''}`}>
                        <div className="bg-gradient-to-r from-blue-600 to-cyan-400 text-white rounded-full w-12 h-12 flex items-center justify-center text-xl font-bold shadow-lg">
                            2
                        </div>
                        <h1 className='text-3xl font-bold text-[#0D1117]'>
                            Add Job Description
                        </h1>
                    </div>
                    <p className={`text-lg w-full text-center lg:text-left text-gray-600 opacity-0 ${block2InView ? 'animate-slide-right [animation-delay:200ms]' : ''}`}>
                        Paste the job description you're targeting. Our intelligent system will analyze the requirements, skills, and qualifications to generate questions that match what recruiters are looking for.
                    </p>
                    <div className={`flex flex-row items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-500 w-fit p-3 rounded-lg opacity-0 hover:from-blue-700 hover:to-cyan-600 transition-all shadow-lg ${block2InView ? 'animate-slide-bottom [animation-delay:400ms]' : ''}`}>
                        <button className='p-2 rounded-lg text-center font-bold w-full flex items-center justify-center text-white'>
                            Learn More
                        </button>
                        <FaChevronRight className='text-white' />
                    </div>
                </div>
            </div>

            {/* Third Block - GitHub Projects */}
            <div ref={block3Ref} className='w-[80vw] flex flex-col lg:flex-row justify-between items-center my-16 rounded-xl p-6'>
                <div className='flex flex-col space-y-6 justify-evenly lg:items-start items-center lg:w-[60%]'>
                    {/* Image for smaller devices */}
                    <div className={`opacity-0 lg:hidden w-full flex items-center justify-center ${block3InView ? 'animate-slide-right [animation-delay:200ms]' : ''}`}>
                        <Image 
                            className='rounded-xl w-full max-w-[400px] shadow-2xl border border-gray-200' 
                            src='/images/step3-github.png' 
                            alt='GitHub Projects Step' 
                            height={360} 
                            width={300} 
                        />
                    </div>

                    <div className={`flex items-center gap-3 opacity-0 ${block3InView ? 'animate-slide-left' : ''}`}>
                        <div className="bg-gradient-to-r from-blue-600 to-cyan-400 text-white rounded-full w-12 h-12 flex items-center justify-center text-xl font-bold shadow-lg">
                            3
                        </div>
                        <h1 className='text-3xl font-bold text-[#0D1117]'>
                            Select GitHub Projects
                        </h1>
                    </div>

                    <p className={`text-lg w-full text-center lg:text-left text-gray-600 opacity-0 ${block3InView ? 'animate-slide-left [animation-delay:200ms]' : ''}`}>
                        Connect your GitHub repositories and select up to 5 code files. Our AI will analyze your coding style, project complexity, and technical skills to create relevant technical interview questions.
                    </p>

                    <div className={`flex flex-row items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-500 w-fit p-3 rounded-lg opacity-0 hover:from-blue-700 hover:to-cyan-600 transition-all shadow-lg ${block3InView ? 'animate-slide-bottom [animation-delay:400ms]' : ''}`}>
                        <button className='p-2 rounded-lg text-center font-bold w-full flex items-center justify-center text-white'>
                            Get Started Now
                        </button>
                        <FaChevronRight className='text-white' />
                    </div>
                </div>

                {/* Image for larger devices */}
                <div className={`hidden lg:block opacity-0 ${block3InView ? 'animate-slide-right [animation-delay:200ms]' : ''}`}>
                    <Image 
                        src='/images/step3-github.png' 
                        alt='GitHub Projects Step' 
                        height={560} 
                        width={500} 
                        className='rounded-xl shadow-2xl border border-gray-200' 
                    />
                </div>
            </div>
        </div>
    )
}

export default Products