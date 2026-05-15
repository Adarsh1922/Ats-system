'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Trophy,
  Medal,
  Award,
  TrendingUp,
  Users,
  Target,
  Loader2,
  Crown,
  Star,
} from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';

interface LeaderboardEntry {
  _id: string;
  candidateName: string;
  candidateEmail: string;
  totalInterviews: number;
  averageScore: number;
  totalScore: number;
  rank: number;
}

export default function LeaderboardPage() {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const jobId = searchParams?.get('jobId');

  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [jobInfo, setJobInfo] = useState<{ title?: string; companyName?: string } | null>(null);

  useEffect(() => {
    fetchLeaderboard();
  }, [jobId]);

  const fetchLeaderboard = async () => {
    setIsLoading(true);
    try {
      const endpoint = jobId
        ? `/api/leaderboard/job/${jobId}`
        : '/api/leaderboard/global';

      const response = await fetch(endpoint);
      const data = await response.json();

      setLeaderboard(data.results || []);
      if (data.job) {
        setJobInfo(data.job);
      }
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="w-6 h-6 text-yellow-500" />;
      case 2:
        return <Medal className="w-6 h-6 text-gray-400" />;
      case 3:
        return <Medal className="w-6 h-6 text-amber-600" />;
      default:
        return <span className="text-lg font-bold text-gray-600">#{rank}</span>;
    }
  };

  const getRankBadgeColor = (rank: number) => {
    switch (rank) {
      case 1:
        return 'bg-gradient-to-r from-yellow-400 to-yellow-600';
      case 2:
        return 'bg-gradient-to-r from-gray-300 to-gray-500';
      case 3:
        return 'bg-gradient-to-r from-amber-400 to-amber-600';
      default:
        return 'bg-gradient-to-r from-blue-500 to-blue-600';
    }
  };

  const isCurrentUser = (email: string) => {
    return session?.user?.email === email;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center mt-20">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto" />
          <p className="mt-4 text-gray-600">Loading leaderboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-12 mt-20">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <Trophy className="w-12 h-12 text-yellow-500" />
            <h1 className="text-5xl font-bold text-gray-900">
              {jobId ? 'Job Leaderboard' : 'Global Leaderboard'}
            </h1>
          </div>
          {jobInfo && (
            <p className="text-xl text-gray-600">
              {jobInfo.title} at {jobInfo.companyName}
            </p>
          )}
          {!jobId && (
            <p className="text-lg text-gray-600">
              Top performers across all interviews
            </p>
          )}
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-xl p-6 shadow-lg border border-gray-200"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Candidates</p>
                <p className="text-2xl font-bold text-gray-900">{leaderboard.length}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-xl p-6 shadow-lg border border-gray-200"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <Target className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Average Score</p>
                <p className="text-2xl font-bold text-gray-900">
                  {leaderboard.length > 0
                    ? Math.round(
                        leaderboard.reduce((sum, e) => sum + e.averageScore, 0) /
                          leaderboard.length
                      )
                    : 0}
                  %
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-xl p-6 shadow-lg border border-gray-200"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-purple-100 rounded-lg">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Top Score</p>
                <p className="text-2xl font-bold text-gray-900">
                  {leaderboard.length > 0
                    ? Math.round(Math.max(...leaderboard.map((e) => e.averageScore)))
                    : 0}
                  %
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Leaderboard Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-2xl shadow-xl overflow-hidden"
        >
          {leaderboard.length === 0 ? (
            <div className="text-center py-12">
              <Award className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600">No interview results yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Rank</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Candidate</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold">
                      Interviews
                    </th>
                    <th className="px-6 py-4 text-center text-sm font-semibold">
                      Avg Score
                    </th>
                    <th className="px-6 py-4 text-center text-sm font-semibold">
                      Total Points
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.map((entry, index) => (
                    <motion.tr
                      key={entry._id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className={`
                        border-b border-gray-100 transition-all hover:bg-blue-50
                        ${isCurrentUser(entry.candidateEmail) ? 'bg-blue-50 border-l-4 border-l-blue-600' : ''}
                        ${entry.rank <= 3 ? 'bg-gradient-to-r from-yellow-50 to-transparent' : ''}
                      `}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`
                            w-12 h-12 rounded-full flex items-center justify-center
                            ${getRankBadgeColor(entry.rank)} text-white font-bold
                          `}
                          >
                            {entry.rank <= 3 ? getRankIcon(entry.rank) : entry.rank}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div>
                            <p className="font-semibold text-gray-900 flex items-center gap-2">
                              {entry.candidateName}
                              {isCurrentUser(entry.candidateEmail) && (
                                <Star className="w-4 h-4 text-blue-600 fill-blue-600" />
                              )}
                            </p>
                            <p className="text-sm text-gray-500">{entry.candidateEmail}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                          <Target className="w-4 h-4" />
                          {entry.totalInterviews}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="text-lg font-bold text-gray-900">
                          {Math.round(entry.averageScore)}%
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="text-lg font-semibold text-gray-700">
                          {Math.round(entry.totalScore)}
                        </span>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}