'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaSearch, FaExternalLinkAlt, FaStar, FaDownload, FaLeaf, FaCode, FaBriefcase, FaGraduationCap, FaPalette } from 'react-icons/fa';
import Link from 'next/link';
import Footer from '@/components/landingpage/Footer';

// Template Data
const templates = [
   {
      id: 1,
      name: "ModernCV",
      category: "Professional",
      author: "Xavier Danaux",
      description: "A classic, elegant, and modern resume template. Extremely popular in both academia and industry.",
      // Using a reliable preview image from a stable source
      image: "https://raw.githubusercontent.com/moderncv/moderncv/master/examples/template_banking_red.png",
      link: "https://www.overleaf.com/latex/templates/moderncv-and-cover-letter-template/sttkgjcysttn",
      tags: ["Classic", "Clean", "ATS-Friendly"],
      color: "from-blue-500 to-indigo-600",
      icon: FaBriefcase
   },
   {
      id: 2,
      name: "Awesome-CV",
      category: "Creative",
      author: "Claud D. Park",
      description: "A LaTeX CV template for people who want to stand out. Features a sleek header and skill bars.",
      image: "https://raw.githubusercontent.com/posquit0/Awesome-CV/master/examples/resume.png",
      link: "https://www.overleaf.com/latex/templates/awesome-cv/dfnvtshmqgrn",
      tags: ["Visual", "Skills", "Popular"],
      color: "from-pink-500 to-rose-500",
      icon: FaPalette
   },
   {
      id: 3,
      name: "Deedy Resume",
      category: "Technical",
      author: "Debarghya Das",
      description: "A popular one-page two-column resume template, widely used by software engineers and CS students.",
      image: "https://raw.githubusercontent.com/deedy/Deedy-Resume/master/OpenFonts/screenshot.png",
      link: "https://www.overleaf.com/latex/templates/deedy-cv/bjryvfsjdyxc",
      tags: ["Tech", "Compact", "Two-Column"],
      color: "from-emerald-500 to-teal-500",
      icon: FaCode
   },
   {
      id: 4,
      name: "AltaCV",
      category: "Professional",
      author: "LianTze Lim",
      description: "A yet another LaTeX CV class, rewritten from scratch. Clean, academic, but with a modern twist.",
      image: "https://raw.githubusercontent.com/liantze/AltaCV/main/sample-v1.png",
      link: "https://www.overleaf.com/latex/templates/altacv-template/phrzxfpczkbh",
      tags: ["Academic", "Modern", "Customizable"],
      color: "from-cyan-500 to-blue-500",
      icon: FaGraduationCap
   },
   {
      id: 5,
      name: "Jake's Resume",
      category: "Technical",
      author: "Jake Gutierrez",
      description: "A no-nonsense, highly ATS-friendly single column resume. The gold standard for FAANG applications.",
      image: "https://github.com/jakegut/resume/raw/master/preview.png",
      link: "https://www.overleaf.com/latex/templates/jakes-resume/syzfjbzmgyxd",
      tags: ["ATS-Optimized", "Simple", "Effective"],
      color: "from-slate-700 to-slate-900",
      icon: FaCode
   },
   {
      id: 6,
      name: "Twenty Seconds CV",
      category: "Creative",
      author: "Carmine Spagnuolo",
      description: "A curve-based template that allows for a picture and skill bars in the sidebar.",
      image: "https://raw.githubusercontent.com/spagnuolocarmine/TwentySecondsCurriculumVitae-LaTex/master/preview.png",
      link: "https://www.overleaf.com/latex/templates/twenty-seconds-curriculum-vitae/gdpnptzggdxv",
      tags: ["Unique", "Sidebar", "Design"],
      color: "from-violet-500 to-purple-600",
      icon: FaPalette
   }
];

const categories = ["All", "Professional", "Technical", "Creative", "Academic"];

const ResumeTemplates = () => {
   const [searchTerm, setSearchTerm] = useState("");
   const [selectedCategory, setSelectedCategory] = useState("All");

   const filteredTemplates = templates.filter(template => {
      const matchesSearch = template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
         template.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === "All" || template.category === selectedCategory;
      return matchesSearch && matchesCategory;
   });

   return (
      <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
         {/* Hero Section */}
         <div className="relative pt-32 pb-20 px-4 overflow-hidden bg-white">
            <div className="absolute inset-0 z-0">
               <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-50 via-white to-white opacity-70"></div>
               <div className="absolute top-[-10%] right-[-5%] w-96 h-96 bg-blue-400/10 rounded-full blur-3xl animate-pulse"></div>
               <div className="absolute bottom-[-10%] left-[-5%] w-96 h-96 bg-purple-400/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
            </div>

            <div className="max-w-7xl mx-auto relative z-10 text-center">
               <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
               >
                  <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-gray-900 mb-6">
                     Craft Your <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Perfect</span> Resume
                  </h1>
                  <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-10 leading-relaxed">
                     Stand out with professional, ATS-friendly templates directly from <span className="font-semibold text-green-600">Overleaf</span>.
                     Choose a design that tells your story.
                  </p>
               </motion.div>

               {/* Search & Filter Bar */}
               <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                  className="max-w-4xl mx-auto bg-white/80 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-100 p-4"
               >
                  <div className="flex flex-col md:flex-row gap-4 items-center">
                     <div className="relative flex-1 w-full">
                        <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                        <input
                           type="text"
                           placeholder="Search templates (e.g., 'Modern', 'Tech')..."
                           className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-blue-500/20 text-gray-700 font-medium transition-all"
                           value={searchTerm}
                           onChange={(e) => setSearchTerm(e.target.value)}
                        />
                     </div>
                     <div className="flex gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-hide">
                        {categories.map(cat => (
                           <button
                              key={cat}
                              onClick={() => setSelectedCategory(cat)}
                              className={`px-6 py-3 rounded-xl text-sm font-bold whitespace-nowrap transition-all duration-300 ${selectedCategory === cat
                                    ? 'bg-gray-900 text-white shadow-lg scale-105'
                                    : 'bg-gray-50 text-gray-500 hover:bg-gray-100 hover:text-gray-900'
                                 }`}
                           >
                              {cat}
                           </button>
                        ))}
                     </div>
                  </div>
               </motion.div>
            </div>
         </div>

         {/* Templates Grid */}
         <div className="flex-grow max-w-7xl mx-auto px-4 py-16 w-full relative z-10">
            <AnimatePresence mode='popLayout'>
               <motion.div
                  layout
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
               >
                  {filteredTemplates.map((template) => (
                     <motion.div
                        layout
                        key={template.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ duration: 0.3 }}
                        className="group relative bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-2xl border border-gray-100 transition-all duration-500"
                     >
                        {/* Card Image Header */}
                        <div className="relative h-64 overflow-hidden bg-gray-100/50">
                           <div className={`absolute inset-0 bg-gradient-to-br ${template.color} opacity-0 group-hover:opacity-10 transition-opacity duration-500`}></div>
                           <img
                              src={template.image}
                              alt={template.name}
                              className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-110 group-hover:rotate-1"
                              onError={(e) => {
                                 const target = e.target as HTMLImageElement;
                                 target.src = "https://placehold.co/600x400/e2e8f0/1e293b?text=Template+Preview"; // Fallback
                              }}
                           />
                           {/* Floating Category Badge */}
                           <div className="absolute top-4 left-4">
                              <span className="px-3 py-1 bg-white/90 backdrop-blur-md rounded-full text-xs font-bold text-gray-800 shadow-sm flex items-center gap-2">
                                 <template.icon className="text-gray-500" />
                                 {template.category}
                              </span>
                           </div>
                           {/* Action Overlay */}
                           <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-[2px]">
                              <Link href={template.link} target="_blank" rel="noopener noreferrer">
                                 <button className="px-6 py-3 bg-white text-gray-900 rounded-full font-bold transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300 shadow-xl flex items-center gap-2 hover:scale-105 active:scale-95">
                                    Open in Overleaf <FaExternalLinkAlt className="text-xs" />
                                 </button>
                              </Link>
                           </div>
                        </div>

                        {/* Content */}
                        <div className="p-6">
                           <div className="flex justify-between items-start mb-2">
                              <div>
                                 <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                                    {template.name}
                                 </h3>
                                 <p className="text-sm text-gray-500 font-medium">by {template.author}</p>
                              </div>
                           </div>
                           <p className="text-gray-600 text-sm leading-relaxed mb-4 line-clamp-2">
                              {template.description}
                           </p>

                           {/* Tags */}
                           <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-100">
                              {template.tags.map(tag => (
                                 <span key={tag} className="text-xs font-medium text-gray-400 bg-gray-50 px-2 py-1 rounded-md">
                                    #{tag}
                                 </span>
                              ))}
                           </div>
                        </div>
                     </motion.div>
                  ))}
               </motion.div>
            </AnimatePresence>

            {filteredTemplates.length === 0 && (
               <div className="text-center py-20 text-gray-400">
                  <div className="text-6xl mb-4">🔍</div>
                  <p className="text-xl font-medium">No templates match your search.</p>
                  <p className="text-sm mt-2">Try adjusting your filters or search terms.</p>
               </div>
            )}
         </div>

         <Footer />
      </div>
   );
};

export default ResumeTemplates;