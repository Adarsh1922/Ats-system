//@ts-nocheck
'use client';

import { useState, useRef } from 'react';
import { Timeline } from "../ui/timline";
import Image from 'next/image';

export const TimelineDemo = () => {
    const data = [
        {
            title: "Resume",
            content: (
                <div>
                    <p className="text-neutral-800 dark:text-neutral-200 text-base font-normal">
                        You&apos;ll have to submit the resume you're applying with, It will help us evaluate and to make sure the interview is in accordance with the content mentioned in resume.
                    </p>
                </div>
            ),
        },
        {
            title: "JD",
            content: (
                <div>
                    <p className="text-neutral-800 dark:text-neutral-200 text-base font-normal">
                        Providing job description helps us in tailoring questions as per needs of recruiters and helps you get more ready for interviews and dealing with commonly asked questions which might help you further.
                    </p>

                </div>
            ),
        },
        {
            title: "Project details",
            content: (
                <div>
                    <p className="text-neutral-600 dark:text-neutral-200 text-base font-normal">
                        Project details are of one the main aspects of hiring for any roles which showcases our experties and abilities. You can give your project details here and based on that we can assess your knowledge and evaluate which could help you in prior interviews.
                    </p>

                </div>
            ),
        },
    ];

    return (
        // <div className="w-full relative flex">
        //     <div className="flex-grow">
        //         <Timeline data={data} />
        //     </div>
        //     <div className="relative flex items-center">
        //         <Image
        //             src="/images/timelineadjimg.png" // Replace with your image path
        //             alt="Description of the image"
        //             width={0}
        //             height={0}
        //             className="h-[50%] w-auto object-contain"
        //             style={{ height: '50%' }}
        //             sizes="50vw"
        //         />
        //     </div>
        // </div>
        <div className="w-full">
            <div>
            <Timeline data={data} />
            </div>
        </div>
    )
}

export const InterviewCard = () => (
    <div className='lg:w-[95vw] flex flex-col lg:flex-row justify-between items-center lg:m-2 gap-8'>
        <div className='lg:m-14 m-4 md:m-12 md:w-[80%] lg:w-[50%] flex flex-col'>
            <h1 className='text-5xl md:text-6xl font-bold w-full leading-tight'>
                Ready to test your <span className='bg-gradient-to-r from-blue-600 to-cyan-400 text-transparent bg-clip-text'>skills?</span>
            </h1>
            <h2 className='mt-6 text-lg text-gray-600 w-full leading-relaxed'>
                Our Advanced Multi AI Agents system allows for efficient interviewing based on many factors such as your projects, JD, resumes etc which helps in the initial screening round and alleviates keyword-based matchmaking.
            </h2>
            <Image
                src='/images/interview1.webp'
                alt='Interview illustration'
                width={800}
                height={400}
                className='md:h-[400px] w-full object-contain lg:hidden mt-6 rounded-xl'
            />
            <button className="mt-8 px-8 py-3 bg-gradient-to-r from-blue-600 to-cyan-500 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-cyan-600 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 w-fit">
                Get Started
            </button>
            <div className="flex flex-row items-center mt-6 gap-2">
                <p className="text-gray-700 hover:text-blue-600 transition-colors cursor-pointer">
                    Already have an interview scheduled?
                </p>
                <p className="text-blue-600 hover:text-blue-700 font-medium cursor-pointer hover:underline">
                    Know more →
                </p>
            </div>
        </div>
        <div className='hidden lg:block lg:w-[45%]'>
            <Image
                src='/images/interview1.webp'
                alt='Interview illustration'
                width={900}
                height={600}
                className='w-full h-auto object-contain rounded-xl shadow-2xl'
                priority
            />
        </div>
    </div>
)


export const InterviewResumeUploader = ({ onResumeExtracted }: { onResumeExtracted?: (text: string) => void }) => {
    const [selectedFile, setSelectedFile] = useState(null);
    const [extractedText, setExtractedText] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [uploadSuccess, setUploadSuccess] = useState(false);
    const fileInputRef = useRef(null);

    const handleFileChange = async (event) => {
        const file = event.target.files[0];
        if (file) {
            // Check if file is PDF
            if (file.type === 'application/pdf') {
                setSelectedFile(file);
                setIsProcessing(true);
                setUploadSuccess(false);

                const formData = new FormData();
                formData.append('file', file);

                try {
                    const response = await fetch('/api/parse-pdf', {
                        method: 'POST',
                        body: formData
                    });
                    const result = await response.json();
                    
                    if (result.success && result.text) {
                        setExtractedText(result.text);
                        setUploadSuccess(true);
                        if (onResumeExtracted) {
                            onResumeExtracted(result.text);
                        }
                    }
                } catch (error) {
                    console.error('PDF parsing failed:', error);
                    alert('Failed to parse PDF. Please try again.');
                    setUploadSuccess(false);
                } finally {
                    setIsProcessing(false);
                }

            } else {
                alert('Please upload a PDF file only');
                event.target.value = null;
            }
        }
    };

    const handleDragOver = (event) => {
        event.preventDefault();
        event.stopPropagation();
    };

    const handleDrop = (event) => {
        event.preventDefault();
        event.stopPropagation();

        const file = event.dataTransfer.files[0];
        if (file && file.type === 'application/pdf') {
            // Trigger file change manually
            const dataTransfer = new DataTransfer();
            dataTransfer.items.add(file);
            fileInputRef.current.files = dataTransfer.files;
            handleFileChange({ target: { files: [file] } });
        } else {
            alert('Please upload a PDF file only');
        }
    };

    const handleAreaClick = () => {
        fileInputRef.current.click();
    };

    return (
        <div className="max-w-6xl w-[100vw] mx-auto p-20 sm:p-6 lg:p-8 mt-20 border rounded-xl">
            {/* Header Section */}
            <div className="mb-8 lg:mb-12">
                <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-blue-600 to-cyan-400 bg-clip-text text-transparent mb-4">
                    1. Upload Your Professional Resume
                </h1>
                <p className="text-gray-600 text-base sm:text-lg">
                    Showcase your skills and experience by uploading your resume.
                    We support PDF format to maintain your document's formatting.
                </p>
            </div>

            {/* Main Content */}
            <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-center">
                {/* Upload Section */}
                <div className="w-full lg:flex-1">
                    <div
                        onClick={handleAreaClick}
                        onDragOver={handleDragOver}
                        onDrop={handleDrop}
                        className={`border-2 border-dashed rounded-xl p-6 sm:p-8 
                            transition-all duration-300 cursor-pointer ${
                            uploadSuccess 
                                ? 'border-green-400 bg-green-50' 
                                : 'border-blue-300 bg-gray-50 hover:border-blue-500'
                        }`}
                    >
                        <div className="flex flex-col items-center justify-center gap-4 sm:gap-6">
                            {uploadSuccess ? (
                                <div className="w-24 h-24 sm:w-32 sm:h-32 bg-green-100 rounded-full flex items-center justify-center">
                                    <svg className="w-16 h-16 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                    </svg>
                                </div>
                            ) : (
                                <img
                                    src="/images/form.jpg"
                                    alt="Resume Upload"
                                    className="w-24 h-24 sm:w-32 sm:h-32 object-contain"
                                />
                            )}
                            <div className="text-center">
                                <p className={`text-lg sm:text-xl font-semibold mb-2 ${
                                    uploadSuccess ? 'text-green-700' : 'text-gray-700'
                                }`}>
                                    {uploadSuccess
                                        ? `✓ ${selectedFile.name}`
                                        : selectedFile
                                        ? `Selected: ${selectedFile.name}`
                                        : 'Drag & Drop your resume here'
                                    }
                                </p>
                                <p className="text-gray-500 text-sm sm:text-base mb-4">
                                    {uploadSuccess ? 'Resume uploaded successfully!' : 'Supported format: PDF only'}
                                </p>
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleFileChange}
                                    accept=".pdf"
                                    className="hidden"
                                />
                                <button
                                    className={`px-6 sm:px-8 py-2 sm:py-3 rounded-lg transition-colors 
                                        text-base sm:text-lg font-medium shadow-lg hover:shadow-xl
                                        disabled:bg-gray-400 disabled:cursor-not-allowed ${
                                        uploadSuccess 
                                            ? 'bg-green-600 text-white hover:bg-green-700' 
                                            : 'bg-blue-600 text-white hover:bg-blue-700'
                                    }`}
                                    disabled={isProcessing}
                                >
                                    {isProcessing ? 'Processing...' : uploadSuccess ? 'Change File' : 'Select File'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Side - Preview or Placeholder */}
                <div className="w-full lg:flex-1">
                    {uploadSuccess && selectedFile ? (
                        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                            {/* PDF Header */}
                            <div className="bg-gradient-to-r from-red-500 to-red-600 p-4 flex items-center gap-3">
                                <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                                </svg>
                                <div className="flex-1">
                                    <p className="text-white font-semibold text-sm truncate">{selectedFile.name}</p>
                                    <p className="text-red-100 text-xs">PDF Document</p>
                                </div>
                                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                            </div>
                            
                            {/* PDF Preview */}
                            <div className="relative bg-gray-100 p-6">
                                <div className="bg-white shadow-md rounded-lg p-8 min-h-[400px] max-h-[400px] overflow-hidden">
                                    {/* Simulated PDF content */}
                                    <div className="space-y-4">
                                        <div className="h-4 bg-gray-800 rounded w-3/4"></div>
                                        <div className="h-3 bg-gray-400 rounded w-1/2"></div>
                                        <div className="h-3 bg-gray-400 rounded w-2/3"></div>
                                        <div className="mt-6 space-y-2">
                                            <div className="h-2 bg-gray-300 rounded w-full"></div>
                                            <div className="h-2 bg-gray-300 rounded w-full"></div>
                                            <div className="h-2 bg-gray-300 rounded w-5/6"></div>
                                        </div>
                                        <div className="mt-6 space-y-2">
                                            <div className="h-3 bg-gray-600 rounded w-1/3"></div>
                                            <div className="h-2 bg-gray-300 rounded w-full"></div>
                                            <div className="h-2 bg-gray-300 rounded w-full"></div>
                                            <div className="h-2 bg-gray-300 rounded w-4/5"></div>
                                        </div>
                                        <div className="mt-6 space-y-2">
                                            <div className="h-3 bg-gray-600 rounded w-2/5"></div>
                                            <div className="h-2 bg-gray-300 rounded w-full"></div>
                                            <div className="h-2 bg-gray-300 rounded w-full"></div>
                                        </div>
                                    </div>
                                    
                                    {/* Overlay text */}
                                    <div className="absolute inset-0 flex items-center justify-center bg-white/80 backdrop-blur-sm">
                                        <div className="text-center">
                                            <svg className="w-16 h-16 text-green-600 mx-auto mb-3" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                            </svg>
                                            <p className="text-gray-900 font-bold text-lg">Resume Uploaded</p>
                                            <p className="text-gray-600 text-sm mt-1">Ready for analysis</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            {/* Footer Info */}
                            <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
                                <div className="flex items-center justify-between text-sm">
                                    <div className="flex items-center gap-2 text-gray-600">
                                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                                        </svg>
                                        <span>{extractedText.split(' ').length} words extracted</span>
                                    </div>
                                    <span className="text-green-600 font-medium flex items-center gap-1">
                                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                        </svg>
                                        Parsed Successfully
                                    </span>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center lg:text-left">
                            <div className="flex flex-col gap-4">
                                <h2 className="text-2xl sm:text-3xl font-bold text-gray-800">
                                    Let your profile{' '}
                                    <span className="bg-gradient-to-r from-blue-500 to-cyan-400 
                                        bg-clip-text text-transparent">
                                        stand out
                                    </span>
                                </h2>
                                <p className="text-gray-600">
                                    Upload your resume to see a preview and get started with your AI-powered interview preparation.
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}


export const JobDescriptionInput = ({ onJDChange }: { onJDChange?: (text: string) => void }) => {
    const [jobDescription, setJobDescription] = useState('');
    const [isSubmitted, setIsSubmitted] = useState(false);

    const handleTextChange = (e) => {
        const text = e.target.value;
        setJobDescription(text);
        setIsSubmitted(false); // Reset submitted state when text changes
    };

    const handleSubmit = () => {
        if (jobDescription.trim()) {
            setIsSubmitted(true);
            if (onJDChange) {
                onJDChange(jobDescription);
            }
        }
    };

    return (
        <div className="max-w-6xl mx-auto p-6 sm:p-8 border rounded-xl my-32">
            {/* Header Section */}
            <div className="mb-8">
                <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-blue-600 to-cyan-400 bg-clip-text text-transparent mb-4">
                    2. Paste Job Description
                </h1>
                <p className="text-gray-600 text-lg max-w-2xl">
                    Paste your job description below and let our AI analyze the key requirements,
                    skills, and qualifications needed for the role.
                </p>
            </div>

            {/* Main Content */}
            <div className="flex flex-col lg:flex-row gap-8 items-start">
                {/* Text Input Section */}
                <div className="w-full lg:w-2/3">
                    <div className="relative">
                        <textarea
                            value={jobDescription}
                            onChange={handleTextChange}
                            placeholder="Paste job description here..."
                            disabled={isSubmitted}
                            className={`w-full min-h-[400px] p-6 rounded-xl border-2 
                                outline-none transition-all duration-300
                                text-gray-700 text-lg resize-none ${
                                isSubmitted 
                                    ? 'border-green-400 bg-green-50/50' 
                                    : 'border-blue-200 bg-gradient-to-b from-blue-50/50 to-transparent focus:border-cyan-400 focus:ring-4 focus:ring-blue-100'
                            }`}
                        />
                        <div className="absolute bottom-4 right-4 text-sm text-gray-500">
                            {jobDescription.length} characters
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="mt-4 flex gap-4">
                        {!isSubmitted ? (
                            <>
                                <button 
                                    onClick={handleSubmit}
                                    disabled={!jobDescription.trim()}
                                    className={`px-6 py-3 rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl font-medium ${
                                        jobDescription.trim()
                                            ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white hover:from-blue-700 hover:to-cyan-600'
                                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                    }`}>
                                    Submit Description
                                </button>
                                <button
                                    onClick={() => setJobDescription('')}
                                    className="px-6 py-3 border-2 border-blue-200 text-blue-600
                                        rounded-lg hover:bg-blue-50 transition-all duration-300
                                        font-medium">
                                    Clear
                                </button>
                            </>
                        ) : (
                            <div className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-lg px-6 py-3">
                                <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                <span className="text-green-800 font-semibold">Job Description Submitted!</span>
                                <button
                                    onClick={() => setIsSubmitted(false)}
                                    className="ml-4 text-blue-600 hover:text-blue-700 font-medium underline">
                                    Edit
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Side Image */}
                <div className="hidden lg:block lg:w-1/3 sticky top-8">
                    <div className="relative h-[500px] w-full rounded-xl overflow-hidden
                        shadow-2xl transform hover:scale-[1.02] transition-transform duration-300">
                        <img
                            src="/images/jobdescription.png"
                            alt="Job Description Analysis"
                            className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-blue-600/20 to-transparent" />
                    </div>
                </div>
            </div>
        </div>
    );
};

