'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Briefcase,
  MapPin,
  DollarSign,
  Clock,
  Building2,
  Calendar,
  Users,
  CheckCircle2,
  Award,
  Target,
  GraduationCap,
  Gift,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { JobPosting } from '@/types/job';

interface JobDetailsModalProps {
  job: JobPosting;
  isOpen: boolean;
  onClose: () => void;
  userRole?: 'candidate' | 'recruiter' | null;
  onApply?: () => void;
  onTakeInterview?: () => void;
  onViewCandidates?: () => void;
  onEdit?: () => void;
}

export default function JobDetailsModal({
  job,
  isOpen,
  onClose,
  userRole,
  onApply,
  onTakeInterview,
  onViewCandidates,
  onEdit,
}: JobDetailsModalProps) {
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
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getEmploymentTypeDisplay = (type: string) => {
    return type
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
  };

  const getWorkModeDisplay = (mode: string) => {
    return mode.charAt(0).toUpperCase() + mode.slice(1);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.2 }}
              className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden my-8"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="sticky top-0 bg-white border-b border-gray-200 px-8 py-6 flex items-start justify-between z-10">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Building2 className="w-5 h-5 text-gray-500" />
                    <span className="text-sm font-medium text-gray-600">{job.companyName}</span>
                  </div>
                  <h2 className="text-3xl font-bold text-gray-900 mb-3">{job.title}</h2>
                  <div className="flex flex-wrap gap-3">
                    <div className="flex items-center gap-1 text-gray-600">
                      <MapPin className="w-4 h-4" />
                      <span className="text-sm">{job.location}</span>
                    </div>
                    <div className="flex items-center gap-1 text-gray-600">
                      <Briefcase className="w-4 h-4" />
                      <span className="text-sm">{getEmploymentTypeDisplay(job.employmentType)}</span>
                    </div>
                    <div className="flex items-center gap-1 text-gray-600">
                      <Users className="w-4 h-4" />
                      <span className="text-sm">{getWorkModeDisplay(job.workMode)}</span>
                    </div>
                    <div className="flex items-center gap-1 text-gray-600">
                      <DollarSign className="w-4 h-4" />
                      <span className="text-sm">{formatSalary()}</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X className="w-6 h-6 text-gray-500" />
                </button>
              </div>

              {/* Content */}
              <div className="px-8 py-6 overflow-y-auto max-h-[calc(90vh-200px)]">
                {/* Description */}
                <section className="mb-8">
                  <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    About the Role
                  </h3>
                  <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                    {job.description}
                  </p>
                </section>

                {/* Responsibilities */}
                {job.responsibilities && job.responsibilities.length > 0 && (
                  <section className="mb-8">
                    <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <Target className="w-5 h-5" />
                      Responsibilities
                    </h3>
                    <ul className="space-y-3">
                      {job.responsibilities.map((resp, index) => (
                        <motion.li
                          key={index}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="flex items-start gap-3"
                        >
                          <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                          <span className="text-gray-700">{resp}</span>
                        </motion.li>
                      ))}
                    </ul>
                  </section>
                )}

                {/* Requirements */}
                {job.requirements && job.requirements.length > 0 && (
                  <section className="mb-8">
                    <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <Award className="w-5 h-5" />
                      Requirements
                    </h3>
                    <ul className="space-y-3">
                      {job.requirements.map((req, index) => (
                        <motion.li
                          key={index}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="flex items-start gap-3"
                        >
                          <CheckCircle2 className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                          <span className="text-gray-700">{req}</span>
                        </motion.li>
                      ))}
                    </ul>
                  </section>
                )}

                {/* Qualifications */}
                {job.qualifications && job.qualifications.length > 0 && (
                  <section className="mb-8">
                    <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <GraduationCap className="w-5 h-5" />
                      Qualifications
                    </h3>
                    <ul className="space-y-3">
                      {job.qualifications.map((qual, index) => (
                        <motion.li
                          key={index}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="flex items-start gap-3"
                        >
                          <CheckCircle2 className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
                          <span className="text-gray-700">{qual}</span>
                        </motion.li>
                      ))}
                    </ul>
                  </section>
                )}

                {/* Benefits */}
                {job.benefits && job.benefits.length > 0 && (
                  <section className="mb-8">
                    <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <Gift className="w-5 h-5" />
                      Benefits & Perks
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {job.benefits.map((benefit, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: index * 0.05 }}
                          className="flex items-center gap-2 p-3 bg-green-50 rounded-lg"
                        >
                          <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0" />
                          <span className="text-sm text-gray-700">{benefit}</span>
                        </motion.div>
                      ))}
                    </div>
                  </section>
                )}

                {/* Interview Info */}
                <section className="mb-8">
                  <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <Clock className="w-5 h-5" />
                    Interview Details
                  </h3>
                  <div className="bg-blue-50 rounded-lg p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-700">Duration:</span>
                      <span className="font-semibold text-gray-900">
                        {job.interviewConfig.duration} minutes
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-700">Difficulty:</span>
                      <span className="font-semibold text-gray-900 capitalize">
                        {job.interviewConfig.difficulty}
                      </span>
                    </div>
                    {job.interviewConfig.passingScore && (
                      <div className="flex items-center justify-between">
                        <span className="text-gray-700">Passing Score:</span>
                        <span className="font-semibold text-gray-900">
                          {job.interviewConfig.passingScore}%
                        </span>
                      </div>
                    )}
                  </div>
                </section>

                {/* Additional Info */}
                <section className="border-t border-gray-200 pt-6">
                  <div className="flex items-center gap-6 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      <span>Posted on {formatDate(job.postedAt)}</span>
                    </div>
                    {userRole === 'recruiter' && (
                      <>
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4" />
                          <span>{job.applicationsCount} applications</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Award className="w-4 h-4" />
                          <span>{job.interviewsCompleted} interviews completed</span>
                        </div>
                      </>
                    )}
                  </div>
                </section>
              </div>

              {/* Footer Actions */}
              <div className="sticky bottom-0 bg-white border-t border-gray-200 px-8 py-4 flex items-center justify-between">
                <Button variant="outline" onClick={onClose}>
                  Close
                </Button>

                <div className="flex gap-3">
                  {userRole === 'candidate' && (
                    <>
                      <Button variant="outline" onClick={onApply} className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4" />
                        Apply
                      </Button>
                      <Button
                        onClick={onTakeInterview}
                        className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2"
                      >
                        <Briefcase className="w-4 h-4" />
                        Take Interview
                      </Button>
                    </>
                  )}

                  {userRole === 'recruiter' && (
                    <>
                      <Button variant="outline" onClick={onEdit} className="flex items-center gap-2">
                        Edit Job
                      </Button>
                      <Button
                        onClick={onViewCandidates}
                        className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2"
                      >
                        <Users className="w-4 h-4" />
                        View Candidates
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}

// Missing import
import { FileText } from 'lucide-react';
