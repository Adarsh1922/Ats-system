'use client';
import React, { useState } from 'react';
import { FaChevronDown, FaChevronUp } from 'react-icons/fa';
import Image from 'next/image';

const Faqs = () => {
    // FAQ data related to your AI-powered ATS
    const data = {
        questions: [
            "How does the AI-powered assessment work?",
            "Is my resume data secure?",
            "How does the project evaluation feature work?",
            "What technology is used for proctoring?",
            "How are my interview responses evaluated?"
        ],
        answers: [
            "Our AI-powered ATS analyzes your resume, GitHub projects, and responses to job-specific questions. The system uses large language models to generate personalized questions based on your experience, skills, and the job requirements.",
            "Absolutely. We take data security seriously. Your resume data is encrypted and only used to generate relevant assessment questions. We don't store your resume data longer than necessary.",
            "When you provide GitHub project links, our AI analyzes your repositories to understand your coding style, project complexity, and technical skills. It then generates targeted questions about your projects to assess your understanding.",
            "We utilize advanced computer vision models for online proctoring. When you start an interview session, our system monitors for potential irregularities while respecting your privacy.",
            "Your responses are evaluated by sophisticated language models trained on industry standards and best practices. The system assesses factors like technical accuracy, problem-solving approach, and communication clarity."
        ]
    };

    const [openedIndex, setOpenedIndex] = useState<number | null>(null);

    const handleClick = (index: number) => {
        setOpenedIndex((prevIndex) => (prevIndex === index ? null : index));
    };

    return (
        <div className='py-20 px-4 bg-white'>
            <div className='max-w-7xl mx-auto'>
                <h2 className='text-center text-3xl md:text-4xl font-bold text-gray-900 mb-16'>
                    Frequently Asked Questions
                </h2>
                
                <div className='flex flex-col md:flex-row gap-12 items-center md:items-start'>
                    {/* Image column */}
                    <div className='w-full md:w-2/5 flex justify-center md:sticky md:top-24'>
                        <div className='relative w-full max-w-md aspect-square'>
                            <Image 
                                src='/images/faq.png' 
                                alt='FAQ illustration'
                                width={500} 
                                height={500}
                                className='rounded-2xl shadow-lg' 
                            />
                            {/* Decorative elements */}
                            <div className='absolute -top-4 -left-4 w-24 h-24 bg-[#69ffe3] opacity-20 rounded-full -z-10'></div>
                            <div className='absolute -bottom-6 -right-6 w-32 h-32 bg-[#2563EB] opacity-10 rounded-full -z-10'></div>
                            <div className='absolute top-1/2 -right-10 w-20 h-20 bg-blue-500 opacity-10 rounded-full -z-10'></div>
                        </div>
                    </div>
                    
                    {/* FAQ column */}
                    <div className='w-full md:w-3/5 space-y-5'>
                        {data.questions.map((question, idx) => (
                            <div
                                key={idx}
                                className='border border-gray-200 rounded-xl overflow-hidden shadow-sm transition-all duration-300 hover:shadow-md'
                            >
                                <button
                                    onClick={() => handleClick(idx)}
                                    className='w-full px-6 py-5 text-left focus:outline-none flex justify-between items-center'
                                >
                                    <h3 className='text-lg font-medium text-gray-800'>{question}</h3>
                                    <span className='ml-6 flex-shrink-0'>
                                        {openedIndex === idx ? (
                                            <FaChevronUp className='h-5 w-5 text-[#2563EB]' />
                                        ) : (
                                            <FaChevronDown className='h-5 w-5 text-[#2563EB]' />
                                        )}
                                    </span>
                                </button>
                                
                                <div 
                                    className={`transition-all duration-300 ease-in-out overflow-hidden ${
                                        openedIndex === idx ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                                    }`}
                                >
                                    <div className='px-6 pb-5'>
                                        <div className='h-px w-full bg-gradient-to-r from-blue-500 to-[#69ffe3] mb-4'></div>
                                        <p className='text-gray-600'>{data.answers[idx]}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Faqs;