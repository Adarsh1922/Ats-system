'use client';
import React, { useState, useEffect } from 'react';
import { Search, MapPin, Plus, Loader2 } from 'lucide-react';
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import Footer from '@/components/landingpage/Footer';
import JobCard from '@/components/jobs/JobCard';
import JobDetailsModal from '@/components/jobs/JobDetailsModal';
import { useUserRole } from '@/hooks/useUserRole';
import { useRouter } from 'next/navigation';
import { JobPosting, EmploymentType, WorkMode } from '@/types/job';

interface Filters {
   employment: EmploymentType[];
   workMode: WorkMode[];
   salary: string[];
}

export default function Jobs() {
   const router = useRouter();
   const { role, isLoading: roleLoading } = useUserRole();
   const [searchTerm, setSearchTerm] = useState('');
   const [location, setLocation] = useState('');
   const [jobs, setJobs] = useState<JobPosting[]>([]);
   const [isLoading, setIsLoading] = useState(true);
   const [selectedJob, setSelectedJob] = useState<JobPosting | null>(null);
   const [isModalOpen, setIsModalOpen] = useState(false);
   const [filters, setFilters] = useState<Filters>({
      employment: [],
      workMode: [],
      salary: [],
   });

   const categories = {
      employment: {
         title: "Employment Type",
         options: [
            { label: "full-time", display: "Full Time" },
            { label: "part-time", display: "Part Time" },
            { label: "remote", display: "Remote" },
            { label: "internship", display: "Internship" },
         ],
      },
      workMode: {
         title: "Work Mode",
         options: [
            { label: "remote", display: "Remote" },
            { label: "hybrid", display: "Hybrid" },
            { label: "on-site", display: "On-site" },
         ],
      },
      salary: {
         title: "Salary Range",
         options: [
            { label: "0-50000", display: "$0 - $50K" },
            { label: "50000-100000", display: "$50K - $100K" },
            { label: "100000-150000", display: "$100K - $150K" },
            { label: "150000-999999", display: "$150K+" },
         ],
      },
   };

   useEffect(() => {
      fetchJobs();
   }, []);

   const fetchJobs = async () => {
      setIsLoading(true);
      try {
         const params = new URLSearchParams();
         if (searchTerm) params.append('search', searchTerm);
         if (location) params.append('location', location);
         if (filters.employment.length > 0) params.append('employmentType', filters.employment.join(','));
         if (filters.workMode.length > 0) params.append('workMode', filters.workMode.join(','));
         
         // Handle salary filters
         if (filters.salary.length > 0) {
            const salaryRanges = filters.salary.map(s => s.split('-').map(Number));
            const minSalary = Math.min(...salaryRanges.map(r => r[0]));
            const maxSalary = Math.max(...salaryRanges.map(r => r[1]));
            params.append('salaryMin', minSalary.toString());
            params.append('salaryMax', maxSalary.toString());
         }

         const response = await fetch(`/api/jobs?${params.toString()}`);
         const data = await response.json();
         setJobs(data.jobs || []);
      } catch (error) {
         console.error('Error fetching jobs:', error);
      } finally {
         setIsLoading(false);
      }
   };

   const handleToggle = (
      category: keyof Filters,
      label: string,
      checked: boolean | 'indeterminate'
   ) => {
      if (checked === 'indeterminate') return;
      setFilters((prev) => ({
         ...prev,
         [category]: checked
            ? [...prev[category], label]
            : prev[category].filter((item) => item !== label),
      }));
   };

   const handleSearch = () => {
      fetchJobs();
   };

   const handleApply = async (jobId: string) => {
      try {
         const response = await fetch('/api/applications', {
            method: 'POST',
            headers: {
               'Content-Type': 'application/json',
            },
            body: JSON.stringify({ jobId }),
         });

         const data = await response.json();

         if (!response.ok) {
            alert(data.error || 'Failed to apply');
            return;
         }

         alert('Application submitted successfully!');
         setIsModalOpen(false);
      } catch (error) {
         console.error('Error applying to job:', error);
         alert('Failed to apply. Please try again.');
      }
   };

   const handleTakeInterview = (jobId: string) => {
      router.push(`/interview?jobId=${jobId}`);
   };

   const handleViewCandidates = (jobId: string) => {
      router.push(`/leaderboard?jobId=${jobId}`);
   };

   const handleEdit = (jobId: string) => {
      router.push(`/jobs/edit/${jobId}`);
   };

   const handleViewDetails = (jobId: string) => {
      const job = jobs.find(j => j._id?.toString() === jobId);
      if (job) {
         setSelectedJob(job);
         setIsModalOpen(true);
      }
   };

   const handleCloseModal = () => {
      setIsModalOpen(false);
      setSelectedJob(null);
   };

   return (
      <div className='mt-[96px] space-y-3'>
         <div className='px-4 md:px-8'>
            {/* Header with Post Job Button for Recruiters */}
            {role === 'recruiter' && (
               <div className="max-w-6xl mx-auto mb-6 flex justify-end">
                  <Button
                     onClick={() => router.push('/jobs/post')}
                     className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2"
                  >
                     <Plus className="w-4 h-4" />
                     Post a Job
                  </Button>
               </div>
            )}

            {/* Search Section */}
            <div className="max-w-6xl mx-auto mb-8">
               <div className="flex flex-col md:flex-row items-center w-full bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                  <div className="flex-1 w-full">
                     <div className="relative flex items-center h-14">
                        <Search className="absolute left-4 h-5 w-5 text-gray-400" />
                        <input
                           className="w-full h-full pl-12 pr-4 focus:outline-none text-gray-700 placeholder-gray-400"
                           placeholder="Job title, keywords..."
                           value={searchTerm}
                           onChange={(e) => setSearchTerm(e.target.value)}
                           onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                        />
                     </div>
                  </div>

                  <div className="w-px h-8 bg-gray-200 mx-4 hidden md:block" />

                  <div className="flex-1 w-full">
                     <div className="relative flex items-center h-14">
                        <MapPin className="absolute left-4 h-5 w-5 text-gray-400" />
                        <input
                           className="w-full h-full pl-12 pr-4 focus:outline-none text-gray-700 placeholder-gray-400"
                           placeholder="Location"
                           value={location}
                           onChange={(e) => setLocation(e.target.value)}
                           onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                        />
                     </div>
                  </div>

                  <Button
                     onClick={handleSearch}
                     className="w-full md:w-auto h-14 px-8 rounded-none bg-blue-600 hover:bg-blue-700 text-lg"
                  >
                     Search
                  </Button>
               </div>
            </div>

            <div className='max-w-6xl mx-auto flex flex-col md:flex-row gap-8'>

               {/* Filters Sidebar */}
               <div className='hidden lg:block w-full md:w-72 space-y-6'>
                  <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                     {Object.entries(categories).map(([categoryKey, { title, options }]) => (
                        <div key={categoryKey} className="mb-6">
                           <h3 className="text-lg font-semibold mb-4 text-gray-800">{title}</h3>
                           <ul className="space-y-3">
                              {options.map(({ label, display }) => (
                                 <li
                                    key={label}
                                    className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
                                    onClick={() => handleToggle(
                                       categoryKey as keyof Filters,
                                       label,
                                       !filters[categoryKey as keyof Filters].includes(label as any)
                                    )}
                                 >
                                    <div className="flex items-center gap-3">
                                       <Checkbox
                                          checked={filters[categoryKey as keyof Filters].includes(label as any)}
                                          onCheckedChange={(checked) =>
                                             handleToggle(categoryKey as keyof Filters, label, checked)
                                          }
                                       />
                                       <span className="text-gray-700">{display}</span>
                                    </div>
                                 </li>
                              ))}
                           </ul>
                        </div>
                     ))}
                     <Button 
                        onClick={handleSearch}
                        className="w-full mt-4 bg-blue-600 hover:bg-blue-700"
                     >
                        Apply Filters
                     </Button>
                  </div>
               </div>


               {/* Job Listings */}
               <div className="flex-1 space-y-4">
                  {isLoading ? (
                     <div className="flex items-center justify-center py-12">
                        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                     </div>
                  ) : jobs.length === 0 ? (
                     <div className="text-center py-12">
                        <p className="text-gray-600">No jobs found. Try adjusting your filters.</p>
                     </div>
                  ) : (
                     jobs.map((job) => (
                        <JobCard
                           key={job._id?.toString()}
                           job={job}
                           userRole={role}
                           onApply={handleApply}
                           onTakeInterview={handleTakeInterview}
                           onViewCandidates={handleViewCandidates}
                           onEdit={handleEdit}
                           onViewDetails={handleViewDetails}
                        />
                     ))
                  )}
               </div>
            </div>
         </div>

         {/* Job Details Modal */}
         {selectedJob && (
            <JobDetailsModal
               job={selectedJob}
               isOpen={isModalOpen}
               onClose={handleCloseModal}
               userRole={role}
               onApply={() => handleApply(selectedJob._id?.toString() || '')}
               onTakeInterview={() => handleTakeInterview(selectedJob._id?.toString() || '')}
               onViewCandidates={() => handleViewCandidates(selectedJob._id?.toString() || '')}
               onEdit={() => handleEdit(selectedJob._id?.toString() || '')}
            />
         )}

         <Footer />
      </div>
   );
}