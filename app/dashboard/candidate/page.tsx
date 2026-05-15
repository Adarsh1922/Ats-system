'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Briefcase,
  Award,
  TrendingUp,
  Target,
  Calendar,
  Loader2,
  FileText,
  Trophy,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useUserRole } from '@/hooks/useUserRole';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Application } from '@/types/application';

export default function CandidateDashboard() {
  const router = useRouter();
  const { data: session } = useSession();
  const { isCandidate, isLoading: roleLoading } = useUserRole();
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalApplications: 0,
    interviewsCompleted: 0,
    averageScore: 0,
    globalRank: 0,
  });

  useEffect(() => {
    if (!roleLoading && isCandidate) {
      fetchCandidateData();
    }
  }, [roleLoading, isCandidate]);

  const fetchCandidateData = async () => {
    setIsLoading(true);
    try {
      // Fetch applications
      const appsResponse = await fetch('/api/applications');
      const appsData = await appsResponse.json();
      
      if (appsData.applications) {
        setApplications(appsData.applications);
        
        const totalApplications = appsData.applications.length;
        const interviewsCompleted = appsData.applications.filter(
          (app: Application) => app.status === 'interview-completed'
        ).length;
        
        setStats((prev) => ({
          ...prev,
          totalApplications,
          interviewsCompleted,
        }));
      }
    } catch (error) {
      console.error('Error fetching candidate data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'applied':
        return 'bg-blue-100 text-blue-800';
      case 'interview-scheduled':
        return 'bg-yellow-100 text-yellow-800';
      case 'interview-completed':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'accepted':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (roleLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center mt-20">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto" />
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!isCandidate) {
    return (
      <div className="min-h-screen flex items-center justify-center mt-20">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h1>
          <p className="text-gray-600">This page is only accessible to candidates.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-12 mt-20">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Welcome back, {session?.user?.name}!
          </h1>
          <p className="text-gray-600">Track your applications and interview performance</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl p-6 shadow-lg border border-gray-200"
          >
            <div className="flex items-center justify-between mb-2">
              <Briefcase className="w-8 h-8 text-blue-600" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{stats.totalApplications}</p>
            <p className="text-sm text-gray-600 mt-1">Applications Submitted</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-xl p-6 shadow-lg border border-gray-200"
          >
            <div className="flex items-center justify-between mb-2">
              <Award className="w-8 h-8 text-green-600" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{stats.interviewsCompleted}</p>
            <p className="text-sm text-gray-600 mt-1">Interviews Completed</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-xl p-6 shadow-lg border border-gray-200"
          >
            <div className="flex items-center justify-between mb-2">
              <Target className="w-8 h-8 text-purple-600" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{stats.averageScore}%</p>
            <p className="text-sm text-gray-600 mt-1">Average Score</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-xl p-6 shadow-lg border border-gray-200 cursor-pointer hover:shadow-xl transition-shadow"
            onClick={() => router.push('/leaderboard')}
          >
            <div className="flex items-center justify-between mb-2">
              <Trophy className="w-8 h-8 text-yellow-600" />
            </div>
            <p className="text-3xl font-bold text-gray-900">
              {stats.globalRank || '-'}
            </p>
            <p className="text-sm text-gray-600 mt-1">Global Rank</p>
          </motion.div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Button
            onClick={() => router.push('/jobs')}
            className="h-24 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white text-lg font-semibold"
          >
            <Briefcase className="w-6 h-6 mr-2" />
            Browse Jobs
          </Button>
          <Button
            onClick={() => router.push('/interview')}
            className="h-24 bg-gradient-to-r from-purple-600 to-pink-500 hover:from-purple-700 hover:to-pink-600 text-white text-lg font-semibold"
          >
            <Award className="w-6 h-6 mr-2" />
            Take Interview
          </Button>
          <Button
            onClick={() => router.push('/leaderboard')}
            className="h-24 bg-gradient-to-r from-green-600 to-teal-500 hover:from-green-700 hover:to-teal-600 text-white text-lg font-semibold"
          >
            <Trophy className="w-6 h-6 mr-2" />
            View Leaderboard
          </Button>
        </div>

        {/* Application History */}
        <div className="bg-white rounded-2xl shadow-xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Application History</h2>
          </div>

          {applications.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">You haven't applied to any jobs yet</p>
              <Button
                onClick={() => router.push('/jobs')}
                className="bg-blue-600 hover:bg-blue-700"
              >
                Browse Jobs
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {applications.map((application, index) => (
                <motion.div
                  key={application._id?.toString()}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="border border-gray-200 rounded-xl p-6 hover:shadow-md transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-semibold text-gray-900">
                          {application.jobTitle}
                        </h3>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                            application.status
                          )}`}
                        >
                          {application.status
                            .split('-')
                            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
                            .join(' ')}
                        </span>
                      </div>
                      <p className="text-gray-600 mb-4">{application.companyName}</p>

                      <div className="flex items-center gap-6 text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          <span>Applied {formatDate(application.appliedAt)}</span>
                        </div>
                        {application.status === 'interview-completed' && (
                          <div className="flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-green-600" />
                            <span className="text-green-600 font-medium">
                              Interview Completed
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-2 ml-4">
                      {application.status === 'applied' && (
                        <Button
                          size="sm"
                          onClick={() =>
                            router.push(`/interview?jobId=${application.jobId.toString()}`)
                          }
                          className="bg-blue-600 hover:bg-blue-700"
                        >
                          <Clock className="w-4 h-4 mr-2" />
                          Take Interview
                        </Button>
                      )}
                      {application.status === 'interview-completed' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            router.push(`/leaderboard?jobId=${application.jobId.toString()}`)
                          }
                        >
                          <Trophy className="w-4 h-4 mr-2" />
                          View Results
                        </Button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
