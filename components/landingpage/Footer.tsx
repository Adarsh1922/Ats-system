import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FaLinkedin, FaTwitter, FaGithub, FaEnvelope, FaRocket, FaShieldAlt, FaUsers } from 'react-icons/fa';

const Footer = () => {
    return (
        <footer className='relative bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 pt-20 pb-8 w-full overflow-hidden text-white'>
            {/* Animated background elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"></div>
                <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl"></div>
            </div>

            <div className='relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
                {/* Top Section - CTA Banner */}
                <div className='mb-16 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-2xl p-8 md:p-12 shadow-2xl transform hover:scale-[1.02] transition-transform duration-300'>
                    <div className='flex flex-col md:flex-row items-center justify-between gap-6'>
                        <div className='text-center md:text-left'>
                            <h3 className='text-2xl md:text-3xl font-bold mb-2'>Ready to Transform Your Hiring?</h3>
                            <p className='text-blue-100 text-lg'>Join thousands of companies using AI-powered interviews</p>
                        </div>
                        <div className='flex flex-col sm:flex-row gap-4'>
                            <Link href="/interview">
                                <button className='px-8 py-4 bg-white text-blue-600 rounded-xl font-bold hover:bg-gray-100 transition-all shadow-lg hover:shadow-xl transform hover:scale-105'>
                                    Start Free Trial
                                </button>
                            </Link>
                            <Link href="#contact">
                                <button className='px-8 py-4 bg-transparent border-2 border-white text-white rounded-xl font-bold hover:bg-white/10 transition-all'>
                                    Contact Sales
                                </button>
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Main Footer Content */}
                <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 pb-12'>
                    {/* Logo and company info */}
                    <div className='lg:col-span-2 space-y-6'>
                        <div className='flex items-center gap-3'>
                            <div className='bg-gradient-to-br from-blue-500 to-cyan-400 p-2 rounded-xl'>
                                <Image 
                                    src='/images/logo.png' 
                                    alt='Verity Logo'
                                    width={32} 
                                    height={32}
                                    className='h-8 w-8' 
                                />
                            </div>
                            <p className='font-bold bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent text-3xl'>Verity</p>
                        </div>
                        <p className='text-gray-300 text-base leading-relaxed max-w-md'>
                            Revolutionizing the hiring process with AI-powered interviews that evaluate real skills, not just resumes. Make smarter hiring decisions with confidence.
                        </p>
                        
                        {/* Trust Badges */}
                        <div className='flex flex-wrap gap-4 pt-4'>
                            <div className='flex items-center gap-2 bg-white/5 px-4 py-2 rounded-lg border border-white/10'>
                                <FaShieldAlt className='text-green-400' />
                                <span className='text-sm text-gray-300'>SOC 2 Certified</span>
                            </div>
                            <div className='flex items-center gap-2 bg-white/5 px-4 py-2 rounded-lg border border-white/10'>
                                <FaUsers className='text-blue-400' />
                                <span className='text-sm text-gray-300'>10K+ Users</span>
                            </div>
                        </div>

                        {/* Social Links */}
                        <div className='flex space-x-4 pt-4'>
                            <Link href="https://linkedin.com" className='group'>
                                <div className='p-3 bg-white/5 rounded-lg border border-white/10 hover:bg-gradient-to-r hover:from-blue-600 hover:to-cyan-500 hover:border-transparent transition-all'>
                                    <FaLinkedin size={20} className='text-gray-300 group-hover:text-white transition-colors' />
                                </div>
                            </Link>
                            <Link href="https://twitter.com" className='group'>
                                <div className='p-3 bg-white/5 rounded-lg border border-white/10 hover:bg-gradient-to-r hover:from-blue-600 hover:to-cyan-500 hover:border-transparent transition-all'>
                                    <FaTwitter size={20} className='text-gray-300 group-hover:text-white transition-colors' />
                                </div>
                            </Link>
                            <Link href="https://github.com" className='group'>
                                <div className='p-3 bg-white/5 rounded-lg border border-white/10 hover:bg-gradient-to-r hover:from-blue-600 hover:to-cyan-500 hover:border-transparent transition-all'>
                                    <FaGithub size={20} className='text-gray-300 group-hover:text-white transition-colors' />
                                </div>
                            </Link>
                            <Link href="mailto:contact@verity.com" className='group'>
                                <div className='p-3 bg-white/5 rounded-lg border border-white/10 hover:bg-gradient-to-r hover:from-blue-600 hover:to-cyan-500 hover:border-transparent transition-all'>
                                    <FaEnvelope size={20} className='text-gray-300 group-hover:text-white transition-colors' />
                                </div>
                            </Link>
                        </div>
                    </div>

                    {/* Products */}
                    <div className='space-y-4'>
                        <h3 className='font-bold text-white text-lg mb-6 flex items-center gap-2'>
                            <div className='w-1 h-6 bg-gradient-to-b from-blue-500 to-cyan-400 rounded-full'></div>
                            Products
                        </h3>
                        <ul className='space-y-3'>
                            <li><Link href="/interview" className='text-gray-400 hover:text-cyan-400 transition-colors flex items-center gap-2 group'>
                                <span className='w-0 group-hover:w-2 h-0.5 bg-cyan-400 transition-all'></span>
                                AI Interviews
                            </Link></li>
                            <li><Link href="#" className='text-gray-400 hover:text-cyan-400 transition-colors flex items-center gap-2 group'>
                                <span className='w-0 group-hover:w-2 h-0.5 bg-cyan-400 transition-all'></span>
                                Smart Proctoring
                            </Link></li>
                            <li><Link href="#" className='text-gray-400 hover:text-cyan-400 transition-colors flex items-center gap-2 group'>
                                <span className='w-0 group-hover:w-2 h-0.5 bg-cyan-400 transition-all'></span>
                                Resume Analysis
                            </Link></li>
                            <li><Link href="#" className='text-gray-400 hover:text-cyan-400 transition-colors flex items-center gap-2 group'>
                                <span className='w-0 group-hover:w-2 h-0.5 bg-cyan-400 transition-all'></span>
                                Skill Assessment
                            </Link></li>
                            <li><Link href="#" className='text-gray-400 hover:text-cyan-400 transition-colors flex items-center gap-2 group'>
                                <span className='w-0 group-hover:w-2 h-0.5 bg-cyan-400 transition-all'></span>
                                Code Evaluation
                            </Link></li>
                            <li><Link href="/leaderboard" className='text-gray-400 hover:text-cyan-400 transition-colors flex items-center gap-2 group'>
                                <span className='w-0 group-hover:w-2 h-0.5 bg-cyan-400 transition-all'></span>
                                Leaderboard
                            </Link></li>
                        </ul>
                    </div>

                    {/* Resources */}
                    <div className='space-y-4'>
                        <h3 className='font-bold text-white text-lg mb-6 flex items-center gap-2'>
                            <div className='w-1 h-6 bg-gradient-to-b from-blue-500 to-cyan-400 rounded-full'></div>
                            Resources
                        </h3>
                        <ul className='space-y-3'>
                            <li><Link href="#" className='text-gray-400 hover:text-cyan-400 transition-colors flex items-center gap-2 group'>
                                <span className='w-0 group-hover:w-2 h-0.5 bg-cyan-400 transition-all'></span>
                                Documentation
                            </Link></li>
                            <li><Link href="#" className='text-gray-400 hover:text-cyan-400 transition-colors flex items-center gap-2 group'>
                                <span className='w-0 group-hover:w-2 h-0.5 bg-cyan-400 transition-all'></span>
                                API Reference
                            </Link></li>
                            <li><Link href="#" className='text-gray-400 hover:text-cyan-400 transition-colors flex items-center gap-2 group'>
                                <span className='w-0 group-hover:w-2 h-0.5 bg-cyan-400 transition-all'></span>
                                Blog & Insights
                            </Link></li>
                            <li><Link href="#" className='text-gray-400 hover:text-cyan-400 transition-colors flex items-center gap-2 group'>
                                <span className='w-0 group-hover:w-2 h-0.5 bg-cyan-400 transition-all'></span>
                                Case Studies
                            </Link></li>
                            <li><Link href="#" className='text-gray-400 hover:text-cyan-400 transition-colors flex items-center gap-2 group'>
                                <span className='w-0 group-hover:w-2 h-0.5 bg-cyan-400 transition-all'></span>
                                Help Center
                            </Link></li>
                            <li><Link href="#" className='text-gray-400 hover:text-cyan-400 transition-colors flex items-center gap-2 group'>
                                <span className='w-0 group-hover:w-2 h-0.5 bg-cyan-400 transition-all'></span>
                                Video Tutorials
                            </Link></li>
                        </ul>
                    </div>

                    {/* Company */}
                    <div className='space-y-4'>
                        <h3 className='font-bold text-white text-lg mb-6 flex items-center gap-2'>
                            <div className='w-1 h-6 bg-gradient-to-b from-blue-500 to-cyan-400 rounded-full'></div>
                            Company
                        </h3>
                        <ul className='space-y-3'>
                            <li><Link href="#" className='text-gray-400 hover:text-cyan-400 transition-colors flex items-center gap-2 group'>
                                <span className='w-0 group-hover:w-2 h-0.5 bg-cyan-400 transition-all'></span>
                                About Us
                            </Link></li>
                            <li><Link href="#" className='text-gray-400 hover:text-cyan-400 transition-colors flex items-center gap-2 group'>
                                <span className='w-0 group-hover:w-2 h-0.5 bg-cyan-400 transition-all'></span>
                                Careers
                            </Link></li>
                            <li><Link href="#" className='text-gray-400 hover:text-cyan-400 transition-colors flex items-center gap-2 group'>
                                <span className='w-0 group-hover:w-2 h-0.5 bg-cyan-400 transition-all'></span>
                                Partners
                            </Link></li>
                            <li><Link href="#" className='text-gray-400 hover:text-cyan-400 transition-colors flex items-center gap-2 group'>
                                <span className='w-0 group-hover:w-2 h-0.5 bg-cyan-400 transition-all'></span>
                                Privacy Policy
                            </Link></li>
                            <li><Link href="#" className='text-gray-400 hover:text-cyan-400 transition-colors flex items-center gap-2 group'>
                                <span className='w-0 group-hover:w-2 h-0.5 bg-cyan-400 transition-all'></span>
                                Terms of Service
                            </Link></li>
                            <li><Link href="#" className='text-gray-400 hover:text-cyan-400 transition-colors flex items-center gap-2 group'>
                                <span className='w-0 group-hover:w-2 h-0.5 bg-cyan-400 transition-all'></span>
                                Contact Us
                            </Link></li>
                        </ul>
                    </div>
                </div>

                {/* Divider with gradient */}
                <div className='relative h-px w-full mb-8'>
                    <div className='absolute inset-0 bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-30'></div>
                </div>
                
                {/* Bottom Section */}
                <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-400">
                    <div className='flex flex-col md:flex-row items-center gap-4'>
                        <p>© 2025 Verity, Inc. All Rights Reserved</p>
                        <div className='hidden md:block w-1 h-1 bg-gray-600 rounded-full'></div>
                        <div className='flex gap-4'>
                            <Link href="#" className='hover:text-cyan-400 transition-colors'>Privacy</Link>
                            <Link href="#" className='hover:text-cyan-400 transition-colors'>Terms</Link>
                            <Link href="#" className='hover:text-cyan-400 transition-colors'>Cookies</Link>
                        </div>
                    </div>
                    <p className="flex items-center gap-2">
                        Made with <span className='text-red-500 animate-pulse'>❤️</span> for better hiring
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;