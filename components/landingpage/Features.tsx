import React from "react";

const Features = () => {
  return (
    <div className="relative w-full min-h-screen overflow-x-hidden bg-gradient-to-b from-gray-50 to-white" id="features">
      {/* Content Container */}
      <div className="relative z-10 flex flex-col items-center justify-center py-16 lg:py-24 px-4">
        <div className="w-full max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-16">
            <h1 className="bg-gradient-to-r from-blue-600 to-cyan-400 text-transparent bg-clip-text text-4xl lg:text-6xl font-bold mb-4">
              Features Specifically Built for You
            </h1>
            <p className="text-gray-600 text-lg lg:text-xl max-w-3xl mx-auto">
              Powerful AI-driven tools designed to revolutionize your interview preparation and hiring process
            </p>
          </div>

          {/* Feature Boxes - First Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 mb-6 lg:mb-8">
            {/* Box 1: AI Question Generation */}
            <div className="group relative flex flex-col border-2 border-cyan-200 p-8 rounded-2xl bg-white hover:bg-gradient-to-br hover:from-blue-50 hover:to-cyan-50 cursor-default backdrop-blur-md transition-all duration-300 ease-in-out transform hover:scale-[1.02] hover:-translate-y-1 shadow-lg hover:shadow-2xl hover:border-cyan-400">
              <div className="flex flex-row gap-4 items-center mb-4">
                <div className="bg-gradient-to-br from-blue-500 to-cyan-400 p-3 rounded-xl shadow-lg">
                  <svg className="h-8 w-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-gray-900">AI Question Generation</h2>
              </div>
              <p className="text-gray-600 leading-relaxed">
                Our advanced AI analyzes your resume, job description, and GitHub projects to generate personalized interview questions. Get MCQs, coding challenges, and theoretical questions tailored to your specific role and experience level.
              </p>
            </div>

            {/* Box 2: Real-time Proctoring */}
            <div className="group relative flex flex-col border-2 border-cyan-200 p-8 rounded-2xl bg-white hover:bg-gradient-to-br hover:from-blue-50 hover:to-cyan-50 cursor-default backdrop-blur-md transition-all duration-300 ease-in-out transform hover:scale-[1.02] hover:-translate-y-1 shadow-lg hover:shadow-2xl hover:border-cyan-400">
              <div className="flex flex-row gap-4 items-center mb-4">
                <div className="bg-gradient-to-br from-green-500 to-emerald-400 p-3 rounded-xl shadow-lg">
                  <svg className="h-8 w-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Real-time Proctoring</h2>
              </div>
              <p className="text-gray-600 leading-relaxed">
                Advanced AI-powered proctoring monitors candidates during interviews using webcam and microphone. Detects face recognition, phone usage, multiple persons, and suspicious behavior to ensure interview integrity.
              </p>
            </div>
          </div>

          {/* Feature Boxes - Second Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
            {/* Box 3: Intelligent Scoring */}
            <div className="group relative flex flex-col border-2 border-cyan-200 p-8 rounded-2xl bg-white hover:bg-gradient-to-br hover:from-blue-50 hover:to-cyan-50 cursor-default backdrop-blur-md transition-all duration-300 ease-in-out transform hover:scale-[1.02] hover:-translate-y-1 shadow-lg hover:shadow-2xl hover:border-cyan-400">
              <div className="flex flex-row gap-4 items-center mb-4">
                <div className="bg-gradient-to-br from-purple-500 to-pink-400 p-3 rounded-xl shadow-lg">
                  <svg className="h-8 w-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Intelligent Scoring</h2>
              </div>
              <p className="text-gray-600 leading-relaxed">
                AI-powered evaluation system scores answers based on correctness, code quality, efficiency, and best practices. Get detailed feedback and performance analytics to understand strengths and areas for improvement.
              </p>
            </div>

            {/* Box 4: GitHub Integration */}
            <div className="group relative flex flex-col border-2 border-cyan-200 p-8 rounded-2xl bg-white hover:bg-gradient-to-br hover:from-blue-50 hover:to-cyan-50 cursor-default backdrop-blur-md transition-all duration-300 ease-in-out transform hover:scale-[1.02] hover:-translate-y-1 shadow-lg hover:shadow-2xl hover:border-cyan-400">
              <div className="flex flex-row gap-4 items-center mb-4">
                <div className="bg-gradient-to-br from-orange-500 to-red-400 p-3 rounded-xl shadow-lg">
                  <svg className="h-8 w-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-gray-900">GitHub Integration</h2>
              </div>
              <p className="text-gray-600 leading-relaxed">
                Seamlessly connect your GitHub repositories to showcase your projects. Our AI analyzes your code quality, project complexity, and technical skills to generate relevant technical questions based on your actual work.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Features;
