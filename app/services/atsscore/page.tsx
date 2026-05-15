'use client';

import React, { useState, useCallback } from 'react';
import { FileUp, CheckCircle2, FileText, Loader2, TrendingUp, AlertCircle, Award, Target, Zap, BookOpen } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import Footer from '@/components/landingpage/Footer';

interface CategoryScores {
  formatting: number;
  keywords: number;
  experience: number;
  education: number;
  skills: number;
  achievements: number;
}

interface ATSResult {
  overallScore: number;
  categoryScores: CategoryScores;
  strengths: string[];
  improvements: string[];
  keywordMatches: string[];
  missingKeywords: string[];
  detailedFeedback: string;
}

export default function ATSScore() {
  const [file, setFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ATSResult | null>(null);

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFile = e.target.files?.[0];
    if (uploadedFile) {
      setFile(uploadedFile);
      setError(null);
      setResult(null);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setError(null);
    setResult(null);

    const formData = new FormData();
    formData.append('file', file);
    if (jobDescription.trim()) {
      formData.append('jobDescription', jobDescription);
    }

    try {
      const response = await fetch('/api/ats-score', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      if (data.success) {
        setResult(data.result);
      } else {
        throw new Error(data.error || 'Failed to score resume');
      }
    } catch (err) {
      console.error('Scoring error:', err);
      setError(err instanceof Error ? err.message : 'Failed to score resume');
    } finally {
      setLoading(false);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      setFile(droppedFile);
      setError(null);
      setResult(null);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return 'bg-green-100';
    if (score >= 60) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 90) return 'Excellent';
    if (score >= 80) return 'Very Good';
    if (score >= 70) return 'Good';
    if (score >= 60) return 'Fair';
    if (score >= 50) return 'Needs Work';
    return 'Poor';
  };

  const categoryIcons: Record<keyof CategoryScores, React.ReactNode> = {
    formatting: <FileText className="w-5 h-5" />,
    keywords: <Target className="w-5 h-5" />,
    experience: <TrendingUp className="w-5 h-5" />,
    education: <BookOpen className="w-5 h-5" />,
    skills: <Zap className="w-5 h-5" />,
    achievements: <Award className="w-5 h-5" />
  };

  const categoryLabels: Record<keyof CategoryScores, string> = {
    formatting: 'Formatting',
    keywords: 'Keywords',
    experience: 'Experience',
    education: 'Education',
    skills: 'Skills',
    achievements: 'Achievements'
  };

  return (
    <div className='mt-[72px]'>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-12 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-3 flex items-center justify-center gap-3">
              <FileText className="w-10 h-10 text-blue-600" />
              ATS Resume Scorer
            </h1>
            <p className="text-lg text-gray-600">
              Get instant feedback on how well your resume performs with Applicant Tracking Systems
            </p>
          </div>

          {/* Upload Section */}
          {!result && (
            <Card className="shadow-xl hover:shadow-2xl transition-shadow duration-300 mb-8">
              <CardHeader>
                <CardTitle className="text-2xl text-center text-gray-800">
                  Upload Your Resume
                </CardTitle>
              </CardHeader>

              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* File Upload */}
                  <div
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                    className={`
                      border-2 border-dashed rounded-lg p-8 text-center 
                      transition-all duration-300 
                      ${file
                        ? 'border-green-500 bg-green-50'
                        : 'border-blue-300 bg-blue-50 hover:border-blue-500 hover:bg-blue-100'
                      }
                    `}
                  >
                    <input
                      type="file"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="file-upload"
                      accept=".pdf,.doc,.docx"
                    />
                    <label
                      htmlFor="file-upload"
                      className="cursor-pointer flex flex-col items-center space-y-3"
                    >
                      <FileUp className="w-16 h-16 text-blue-500" />
                      {file ? (
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-6 h-6 text-green-500" />
                          <span className="text-base font-medium text-gray-700">{file.name}</span>
                        </div>
                      ) : (
                        <>
                          <p className="text-base text-gray-700 font-medium">
                            Drag and drop your resume here
                          </p>
                          <p className="text-sm text-gray-500">
                            or click to browse
                          </p>
                          <span className="text-xs text-gray-400">
                            Supports PDF, DOC, DOCX formats
                          </span>
                        </>
                      )}
                    </label>
                  </div>

                  {/* Job Description (Optional) */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Job Description (Optional)
                    </label>
                    <textarea
                      value={jobDescription}
                      onChange={(e) => setJobDescription(e.target.value)}
                      placeholder="Paste the job description here to get keyword matching analysis..."
                      className="w-full h-32 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Adding a job description helps identify missing keywords and improves accuracy
                    </p>
                  </div>

                  {loading && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-center">
                        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                      </div>
                      <p className="text-sm text-gray-600 text-center font-medium">
                        Analyzing your resume with AI...
                      </p>
                    </div>
                  )}

                  {error && (
                    <div className="flex items-center gap-2 text-red-600 bg-red-50 p-4 rounded-lg border border-red-200">
                      <AlertCircle className="w-5 h-5 flex-shrink-0" />
                      <span className="text-sm">{error}</span>
                    </div>
                  )}

                  <Button
                    type="submit"
                    disabled={!file || loading}
                    className="w-full h-12 text-base font-semibold"
                    variant={file && !loading ? "default" : "secondary"}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Target className="mr-2 h-5 w-5" />
                        Get ATS Score
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Results Section */}
          {result && (
            <div className="space-y-6">
              {/* Overall Score Card */}
              <Card className={`shadow-xl ${getScoreBgColor(result.overallScore)} border-2`}>
                <CardContent className="pt-8">
                  <div className="text-center">
                    <div className="inline-flex items-center justify-center w-32 h-32 rounded-full bg-white shadow-lg mb-4">
                      <div className="text-center">
                        <div className={`text-5xl font-bold ${getScoreColor(result.overallScore)}`}>
                          {result.overallScore}
                        </div>
                        <div className="text-sm text-gray-600 font-medium">/ 100</div>
                      </div>
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">
                      {getScoreLabel(result.overallScore)}
                    </h2>
                    <p className="text-gray-700 max-w-2xl mx-auto">
                      {result.detailedFeedback}
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Category Scores */}
              <Card className="shadow-xl">
                <CardHeader>
                  <CardTitle className="text-xl">Category Breakdown</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {Object.entries(result.categoryScores).map(([category, score]) => (
                      <div key={category} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className={`${getScoreColor(score)}`}>
                              {categoryIcons[category as keyof CategoryScores]}
                            </div>
                            <span className="font-medium text-gray-700">
                              {categoryLabels[category as keyof CategoryScores]}
                            </span>
                          </div>
                          <span className={`font-bold ${getScoreColor(score)}`}>
                            {score}%
                          </span>
                        </div>
                        <Progress value={score} className="h-2" />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Strengths and Improvements */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Strengths */}
                <Card className="shadow-xl border-green-200">
                  <CardHeader className="bg-green-50">
                    <CardTitle className="text-lg flex items-center gap-2 text-green-800">
                      <CheckCircle2 className="w-5 h-5" />
                      Strengths
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <ul className="space-y-3">
                      {result.strengths.map((strength, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                          <span className="text-sm text-gray-700">{strength}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>

                {/* Improvements */}
                <Card className="shadow-xl border-orange-200">
                  <CardHeader className="bg-orange-50">
                    <CardTitle className="text-lg flex items-center gap-2 text-orange-800">
                      <AlertCircle className="w-5 h-5" />
                      Areas for Improvement
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <ul className="space-y-3">
                      {result.improvements.map((improvement, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                          <span className="text-sm text-gray-700">{improvement}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </div>

              {/* Keywords Analysis */}
              {(result.keywordMatches.length > 0 || result.missingKeywords.length > 0) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Matched Keywords */}
                  {result.keywordMatches.length > 0 && (
                    <Card className="shadow-xl">
                      <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                          <Target className="w-5 h-5 text-blue-600" />
                          Matched Keywords
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="flex flex-wrap gap-2">
                          {result.keywordMatches.map((keyword, index) => (
                            <span
                              key={index}
                              className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium"
                            >
                              {keyword}
                            </span>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Missing Keywords */}
                  {result.missingKeywords.length > 0 && (
                    <Card className="shadow-xl">
                      <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                          <AlertCircle className="w-5 h-5 text-red-600" />
                          Missing Keywords
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="flex flex-wrap gap-2">
                          {result.missingKeywords.map((keyword, index) => (
                            <span
                              key={index}
                              className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm font-medium"
                            >
                              {keyword}
                            </span>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-4 justify-center">
                <Button
                  onClick={() => {
                    setResult(null);
                    setFile(null);
                    setJobDescription('');
                  }}
                  variant="outline"
                  className="px-8"
                >
                  Score Another Resume
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
