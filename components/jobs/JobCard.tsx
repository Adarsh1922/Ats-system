'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  Briefcase,
  MapPin,
  DollarSign,
  Clock,
  Building2,
  Calendar,
  Eye,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { JobPosting } from '@/types/job';

interface JobCardProps {
  job: JobPosting;
  userRole?: 'candidate' | 'recruiter' | null;
  onApply?: (jobId: string) => void;
  onTakeInterview?: (jobId: string) => void;
  onViewCandidates?: (jobId: string) => void;
  onEdit?: (jobId: string) => void;
  onViewDetails?: (jobId: string) => void;
}

export default function JobCard({
  job,
  userRole,
  onApply,
  onTakeInterview,
  onViewCandidates,
  onEdit,
  onViewDetails,
}: JobCardProps) {
  const formatSalary = () => {
    const { min, max, currency } = job.salaryRange;
    const formatter = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    });
    return `${formatter.format(min)} - ${formatter.format(max)}`;
  };

  const formatDate = (date: Date) => {
    const now = new Date();
    const posted = new Date(date);
    const diffTime = Math.abs(now.getTime() - posted.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
    return `${Math.floor(diffDays / 30)}mo ago`;
  };

  const getEmploymentTypeColor = (type: string) => {
    switch (type) {
      case 'full-time':
        return 'bg-blue-100 text-blue-800';
      case 'part-time':
        return 'bg-green-100 text-green-800';
      case 'contract':
        return 'bg-purple-100 text-purple-800';
      case 'internship':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getWorkModeColor = (mode: string) => {
    switch (mode) {
      case 'remote':
        return 'bg-green-100 text-green-800';
      case 'hybrid':
        return 'bg-yellow-100 text-yellow-800';
      case 'on-site':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="p-6 bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all cursor-pointer"
      onClick={() => onViewDetails?.(job._id?.toString() || '')}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Building2 className="w-5 h-5 text-gray-500" />
            <span className="text-sm font-medium text-gray-600">{job.companyName}</span>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">{job.title}</h3>

          <div className="flex flex-wrap gap-2 mb-3">
            <span
              className={`px-3 py-1 rounded-full text-xs font-medium ${getEmploymentTypeColor(
                job.employmentType
              )}`}
            >
              {job.employmentType.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
            </span>
            <span
              className={`px-3 py-1 rounded-full text-xs font-medium ${getWorkModeColor(
                job.workMode
              )}`}
            >
              {job.workMode.charAt(0).toUpperCase() + job.workMode.slice(1)}
            </span>
            <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-xs font-medium flex items-center gap-1">
              <DollarSign className="w-3 h-3" />
              {formatSalary()}
            </span>
          </div>

          <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
            <div className="flex items-center gap-1">
              <MapPin className="w-4 h-4" />
              <span>{job.location}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>{job.interviewConfig.duration} min interview</span>
            </div>
          </div>

          <p className="text-gray-600 text-sm line-clamp-2">{job.description}</p>
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <div className="flex items-center gap-4 text-xs text-gray-500">
          <div className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            <span>Posted {formatDate(job.postedAt)}</span>
          </div>
          {userRole === 'recruiter' && (
            <>
              <div className="flex items-center gap-1">
                <Users className="w-3 h-3" />
                <span>{job.applicationsCount} applications</span>
              </div>
              <div className="flex items-center gap-1">
                <Eye className="w-3 h-3" />
                <span>{job.viewsCount} views</span>
              </div>
            </>
          )}
        </div>

        <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
          {userRole === 'candidate' && (
            <>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onApply?.(job._id?.toString() || '')}
                className="text-xs"
              >
                Apply
              </Button>
              <Button
                size="sm"
                onClick={() => onTakeInterview?.(job._id?.toString() || '')}
                className="text-xs bg-blue-600 hover:bg-blue-700"
              >
                <Briefcase className="w-3 h-3 mr-1" />
                Take Interview
              </Button>
            </>
          )}

          {userRole === 'recruiter' && (
            <>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onEdit?.(job._id?.toString() || '')}
                className="text-xs"
              >
                Edit
              </Button>
              <Button
                size="sm"
                onClick={() => onViewCandidates?.(job._id?.toString() || '')}
                className="text-xs bg-blue-600 hover:bg-blue-700"
              >
                <Users className="w-3 h-3 mr-1" />
                View Candidates
              </Button>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
}
