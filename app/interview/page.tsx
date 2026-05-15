'use client';
import Footer from '@/components/landingpage/Footer'
import React, { useState, useEffect } from 'react'
import {
    InterviewCard,
    InterviewResumeUploader,
    JobDescriptionInput,
    TimelineDemo
} from '@/components/interview/Interviewcomp'
import { GithubFileSelector } from '@/components/interview/GithubFileSelector'
import { CameraVerificationModal } from '@/components/interview/CameraVerificationModal'
import { useRouter, useSearchParams } from 'next/navigation'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { useUserRole } from '@/hooks/useUserRole'
import { ShieldAlert, Loader2 } from 'lucide-react'

// Define CurrentUser type locally
type CurrentUser = {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
};

const Interview = () => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { user } = useCurrentUser();
    const { role, isLoading: roleLoading, isRecruiter } = useUserRole();
    const [resumeText, setResumeText] = useState('');
    const [jobDescription, setJobDescription] = useState('');
    const [githubCode, setGithubCode] = useState<any>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [showVerificationModal, setShowVerificationModal] = useState(false);
    const [jobId, setJobId] = useState<string | null>(null);

    useEffect(() => {
        // Get jobId from URL if present
        const jobIdParam = searchParams?.get('jobId');
        if (jobIdParam) {
            setJobId(jobIdParam);
        }
    }, [searchParams]);

    // Show loading while checking role
    if (roleLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center mt-20">
                <div className="text-center">
                    <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto" />
                    <p className="mt-4 text-gray-600">Loading...</p>
                </div>
            </div>
        );
    }

    // Block recruiters from accessing interview page
    if (isRecruiter) {
        return (
            <div className="min-h-screen flex items-center justify-center mt-20 px-4">
                <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
                    <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <ShieldAlert className="w-10 h-10 text-red-600" />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-4">Access Denied</h1>
                    <p className="text-gray-600 mb-6">
                        Recruiters cannot take interviews. This feature is only available for candidates.
                    </p>
                    <div className="space-y-3">
                        <button
                            onClick={() => router.push('/jobs')}
                            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
                        >
                            View Jobs
                        </button>
                        <button
                            onClick={() => router.push('/dashboard/recruiter')}
                            className="w-full py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-semibold transition-colors"
                        >
                            Go to Dashboard
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const handleStartInterview = () => {
        // Validate that we have all required data
        if (!resumeText || !jobDescription || !githubCode) {
            alert('Please complete all sections:\n- Upload Resume\n- Paste Job Description\n- Select GitHub Files');
            return;
        }

        // Show verification modal instead of starting directly
        setShowVerificationModal(true);
    };

    const handleVerificationComplete = async (selectedDeviceId?: string) => {
        setShowVerificationModal(false);
        setIsGenerating(true);

        try {
            // Send structured data to Python FastAPI microservice
            const response = await fetch('http://localhost:8000/generate-questions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    userId: (user as CurrentUser | null)?.id || null,
                    resume: resumeText,
                    jobDescription: jobDescription,
                    githubFiles: githubCode.files.map((file: any) => ({
                        repository: file.repository,
                        filePath: file.filePath,
                        extension: file.extension,
                        lines: file.lines.slice(0, 100), // Send first 100 lines as array
                    })),
                    jobId: jobId, // Include job context
                }),
            });

            if (!response.ok) {
                throw new Error('Failed to generate questions');
            }

            const data = await response.json();

            // Store session ID and questions in session storage
            sessionStorage.setItem('interviewSessionId', data.sessionId);
            sessionStorage.setItem('generatedQuestions', JSON.stringify(data.questions || []));
            // Store selected webcam device ID
            if (selectedDeviceId) {
                sessionStorage.setItem('selectedWebcamDeviceId', selectedDeviceId);
            }
            sessionStorage.setItem('interviewContext', JSON.stringify({
                resumeText,
                jobDescription,
                githubCode,
                jobId, // Store job context
            }));

            // Navigate to interview session
            router.push('/interview/session');
        } catch (error) {
            console.error('Error generating questions:', error);
            alert('Failed to generate interview questions. Please make sure the Python microservice is running on localhost:8000');
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className='mt-[84px] flex flex-col items-center justify-center overflow-hidden'>
            <InterviewCard />
            <TimelineDemo />

            {/* The three interview page components: */}
            <InterviewResumeUploader onResumeExtracted={setResumeText} />
            <JobDescriptionInput onJDChange={setJobDescription} />
            <GithubFileSelector onCodeAccumulated={setGithubCode} />
            
            {/* Start Interview Button */}
            <div className="max-w-6xl w-full mx-auto p-8 mb-12">
                <button
                    onClick={handleStartInterview}
                    disabled={isGenerating || !resumeText || !jobDescription || !githubCode}
                    className={`w-full py-4 rounded-xl font-bold text-lg transition-all shadow-lg ${
                        isGenerating || !resumeText || !jobDescription || !githubCode
                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            : 'bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:from-green-600 hover:to-emerald-600 hover:shadow-xl'
                    }`}
                >
                    {isGenerating ? (
                        <span className="flex items-center justify-center gap-2">
                            <span className="animate-spin">⏳</span>
                            Generating Interview Questions...
                        </span>
                    ) : (
                        'Start Interview'
                    )}
                </button>

                {/* Status Indicators */}
                <div className="mt-4 grid grid-cols-3 gap-4 text-sm">
                    <div className={`p-3 rounded-lg text-center ${resumeText ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {resumeText ? '✓' : '○'} Resume
                    </div>
                    <div className={`p-3 rounded-lg text-center ${jobDescription ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {jobDescription ? '✓' : '○'} Job Description
                    </div>
                    <div className={`p-3 rounded-lg text-center ${githubCode ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {githubCode ? '✓' : '○'} GitHub Files
                    </div>
                </div>
            </div>

            {/* Camera Verification Modal */}
            <CameraVerificationModal
                isOpen={showVerificationModal}
                onClose={() => setShowVerificationModal(false)}
                onVerified={handleVerificationComplete}
            />

            <Footer />
        </div>
    )
}

export default Interview