//@ts-nocheck
'use client';
import Footer from '@/components/landingpage/Footer';
import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';

import Link from 'next/link';
import ProfileCard from '@/components/profile/ProfileCard';
import ogoutButton from '@/components/shared/LogoutButton';
import {
   ProfileSummary,
   Education,
   KeySkills,
   Projects,
   Resume,
   Preferences,
   Language,
} from '@/components/profile/ProfileSections';
import { ExperienceSection } from '@/components/experience/ExperienceSection';
import { InterviewHistory } from '@/components/profile/InterviewHistory';
import { useProfile } from '@/app/hooks/useProfile';

const ProfilePage = () => {
   const { data: session, status } = useSession();
   const router = useRouter();
   const { profile, loading: profileLoading, updateProfile } = useProfile();
   
   // MOVE ALL HOOKS BEFORE ANY CONDITIONAL RETURNS
   
   // Track the currently active section
   const [activeSection, setActiveSection] = useState('profileSummary');

   // Create refs for each section
   const sectionRefs = {
      profileSummary: useRef<HTMLDivElement>(null),
      education: useRef<HTMLDivElement>(null),
      keySkills: useRef<HTMLDivElement>(null),
      experience: useRef<HTMLDivElement>(null),
      projects: useRef<HTMLDivElement>(null),
      interviewHistory: useRef<HTMLDivElement>(null),
      resume: useRef<HTMLDivElement>(null),
      preferences: useRef<HTMLDivElement>(null),
      language: useRef<HTMLDivElement>(null),
   };

   // Intersection Observer to update active section as you scroll
   useEffect(() => {
      // Only set up the observer if we're authenticated
      if (status === 'authenticated') {
         const observerOptions = {
            root: null,
            rootMargin: '0px',
            threshold: 0.6, // 60% of the section is visible
         };

         const observerCallback = (entries: IntersectionObserverEntry[]) => {
            entries.forEach((entry) => {
               if (entry.isIntersecting) {
                  setActiveSection(entry.target.id);
               }
            });
         };

         const observer = new IntersectionObserver(observerCallback, observerOptions);

         Object.values(sectionRefs).forEach((ref) => {
            if (ref.current) observer.observe(ref.current);
         });

         return () => observer.disconnect();
      }
   }, [status]); // Add status as a dependency

   // Authentication effect
   useEffect(() => {
      if (status === 'unauthenticated') {
         router.push('/auth/signin');
      }
   }, [status, router]);

   // Smooth scroll to the corresponding section when a sidebar item is clicked
   const handleClick = (sectionId: string) => {
      sectionRefs[sectionId].current?.scrollIntoView({ behavior: 'smooth' });
   };

   const data = {
      name: ["Profile Summary", "Education", "Key Skills", "Experience", "Projects", "Interview History", "Resume", "Preferences", "Language"],
      section: ["profileSummary", "education", "keySkills", "experience", "projects", "interviewHistory", "resume", "preferences", "language"]
   }

   // NOW YOU CAN HAVE YOUR CONDITIONAL RETURNS
   if (status === 'loading' || profileLoading) {
      return (
         <div className="flex items-center justify-center min-h-screen">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
         </div>
      );
   }
   
   if (!session) {
      return null;
   }

   return (
      <div className="bg-[#F8F9FA]">
         {/* REST OF YOUR CODE REMAINS THE SAME */}
         {/* HEADER */}
         <div className="bg-white border-b border-gray-200 shadow-sm p-5 px-12 flex justify-between items-center">
            <Link href="/">
               <div className="flex justify-start items-center lg:gap-4 gap-2 cursor-pointer group">
                  <img className="h-8 w-8 transition-transform duration-300 group-hover:scale-110" src="/images/logo.png" alt="Logo" />
                  <p className="font-bold text-gray-800 text-2xl transition-colors duration-300 group-hover:text-blue-600">Verity</p>
               </div>
            </Link>
            <button 
               onClick={() => {
                  signOut({ callbackUrl: '/' });
               }}
               className='px-6 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-semibold transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-lg flex items-center gap-2'
            >
               <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clipRule="evenodd" />
               </svg>
               Logout
            </button>
         </div>

         {/* PROFILE CARD */}
         <ProfileCard profile={profile} onUpdate={updateProfile} />

         {/* MAIN CONTENT */}
         <div className="flex flex-col lg:flex-row lg:px-10">
            {/* SIDEBAR */}
            <div className="lg:w-[20vw] w-full lg:mr-8 mb-32 rounded-2xl">
               <div className="bg-white p-4 lg:sticky top-20 border border-gray-300 rounded-2xl shadow-md z-50">
                  <h1 className="text-3xl font-bold font-sans mb-4 mt-2 pl-2">Quick Links</h1>
                  {
                     data.section.map((item, idx) => (
                        <ul className="space-y-2 my-8 pl-4" key={item}>
                           <li
                              className={`cursor-pointer ${activeSection === item
                                 ? 'font-bold text-blue-600'
                                 : 'text-gray-900'
                                 }`}
                              onClick={() => handleClick(item)}
                           >
                              {data.name[idx]}
                           </li>
                        </ul>
                     ))
                  }
               </div>
            </div>

            {/* CONTENT SECTIONS */}
            <div className="flex-1 space-y-16 p-4">
               <section id="profileSummary" ref={sectionRefs.profileSummary}>
                  <ProfileSummary profile={profile} onUpdate={updateProfile} />
               </section>
               <section id="education" ref={sectionRefs.education}>
                  <Education profile={profile} onUpdate={updateProfile} />
               </section>
               <section id="keySkills" ref={sectionRefs.keySkills}>
                  <KeySkills profile={profile} onUpdate={updateProfile} />
               </section>
               <section id="experience" ref={sectionRefs.experience}>
                  <ExperienceSection />
               </section>
               <section id="projects" ref={sectionRefs.projects}>
                  <Projects profile={profile} onUpdate={updateProfile} />
               </section>
               <section id="interviewHistory" ref={sectionRefs.interviewHistory}>
                  <InterviewHistory />
               </section>
               <section id="resume" ref={sectionRefs.resume}>
                  <Resume profile={profile} onUpdate={updateProfile} />
               </section>
               <section id="preferences" ref={sectionRefs.preferences}>
                  <Preferences profile={profile} onUpdate={updateProfile} />
               </section>
               <section id="language" ref={sectionRefs.language}>
                  <Language profile={profile} onUpdate={updateProfile} />
               </section>
            </div>
         </div>

         {/* FOOTER */}
         <Footer />
      </div>
   );
};

export default ProfilePage;