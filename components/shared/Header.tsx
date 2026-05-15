'use client';
import React, { useState, useEffect, useRef } from 'react'
import { FaChevronDown, FaChevronRight } from 'react-icons/fa';
import { FaBars, FaUser, FaTimes } from 'react-icons/fa';
import { signIn, signOut, useSession } from "next-auth/react"
import Link from 'next/link';
import Image from 'next/image';
import { useUserRole } from '@/hooks/useUserRole';

const Header = () => {
    const { data: session, status } = useSession();
    const { role, isRecruiter, isCandidate } = useUserRole();
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    const data = {
        name: ['Interview Prep Guide', 'ATS Score', 'Resumes Templates'],
        photos: ['/images/logo.png', '/images/samples.svg', '/images/score.svg'],
        redir: ['/services/prepguide', '/services/atsscore', '/services/resumetemplates'],
        about: ["Interview prep kit here, btw I'm myself unemployed so read at your own risk, HaHa just kidding please read",
            "This is currently unavailable. Nonetheless, I am planning to just make a Gpt wrapper here lol",
            "Oh yes this is reliable since I personally have selected few most used resumes. If you get job, Please refer me!!"],
    }

    useEffect(() => {
        setIsAuthenticated(status === 'authenticated');
    }, [status]);

    const [logined, setLogined] = useState(false);

    //For Services
    const [ServicesOpen, setServicesOpen] = useState(false);
    const toggleServices = () => {
        setServicesOpen(!ServicesOpen);
    }

    //Menu option for smaller devices
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);
    const toggleMenu = () => {
        setMenuOpen(!menuOpen);
    }

    // Handle click outside to close menu
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            // Check if the click is outside the menu and menu button
            if (
                menuRef.current &&
                !menuRef.current.contains(event.target as Node) &&
                !(event.target as HTMLElement).closest('button[aria-label="menu-toggle"]')
            ) {
                setMenuOpen(false);
                setServicesOpen(false);
            }
        };

        // Add event listener when menu is open
        if (menuOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        // Cleanup the event listener
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [menuOpen]);

    const handlelogin = () => {
        signIn('google');
    }

    const [isHidden, setIsHidden] = useState(false);
    const [lastScrollY, setLastScrollY] = useState(0);

    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > lastScrollY) {
                setIsHidden(true);  // Hide when scrolling down
            } else {
                setIsHidden(false); // Show when scrolling up
            }
            setLastScrollY(window.scrollY);
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, [lastScrollY]);

    return (
        <div className={`fixed top-0 left-0 w-full bg-white/95 backdrop-blur-md border-b border-gray-200 shadow-sm p-4 z-50 flex flex-row items-center justify-between transition-transform duration-300 ${isHidden ? "-translate-y-full" : "translate-y-0"}`}>

            <Link href='/'>
                <div className='flex justify-start items-center lg:pl-10 lg:gap-3 gap-2 cursor-pointer group/logo p-2 rounded-xl hover:bg-blue-50 transition-colors duration-300'>
                    <img className='h-10 w-10 transition-transform duration-300 group-hover/logo:scale-110' src='/images/logo.png' alt='Verity Logo' />
                    <p className='font-bold text-gray-800 text-2xl transition-colors duration-300 group-hover/logo:text-blue-600'>Verity</p>
                </div>
            </Link>

            <div className="hidden lg:flex flex-row gap-8 pr-10 items-center">
                {/* Only show Interview link for candidates */}
                {!isRecruiter && (
                    <Link href='/interview' className="font-semibold text-gray-700 hover:text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 transition-all duration-300">
                        Interview
                    </Link>
                )}

                <div className="font-semibold cursor-pointer relative group/services">
                    <div className='font-semibold text-gray-700 hover:text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 transition-all duration-300 flex items-center gap-1'>
                        Services
                        <FaChevronDown className="text-xs transition-transform duration-300 group-hover/services:rotate-180" />
                    </div>
                    <div className="absolute top-full left-1/2 transform -translate-x-1/2 pt-4 w-[650px] opacity-0 invisible group-hover/services:opacity-100 group-hover/services:visible transition-all duration-300 pointer-events-none group-hover/services:pointer-events-auto">
                        <div className="bg-white border border-gray-200 rounded-xl shadow-2xl">
                            <div className="flex flex-row p-6 gap-4">
                                {[
                                    { name: 'Interview Prep Guide', icon: '📚', href: '/services/prepguide', desc: 'Comprehensive guide to ace your interviews with expert tips and strategies' },
                                    { name: 'ATS Score', icon: '📊', href: '/services/atsscore', desc: 'Analyze your resume compatibility with Applicant Tracking Systems' },
                                    { name: 'Resume Templates', icon: '📄', href: '/services/resumetemplates', desc: 'Professional resume templates designed to get you noticed' }
                                ].map((item, index) => (
                                    <Link key={index} href={item.href} className="flex-1">
                                        <div className="flex flex-col items-start gap-3 p-4 rounded-lg hover:bg-blue-50 active:scale-95 transition-all duration-200 group/item">
                                            <div className="text-3xl group-hover/item:scale-110 transition-transform duration-200">
                                                {item.icon}
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-base font-semibold text-gray-800 group-hover/item:text-blue-600 transition-colors">{item.name}</span>
                                                <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                                                    {item.desc}
                                                </p>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                <Link href='/jobs' className='font-semibold text-gray-700 hover:text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 transition-all duration-300'>
                    Jobs
                </Link>

                {/* Show Leaderboard link */}
                <Link href='/leaderboard' className='font-semibold text-gray-700 hover:text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 transition-all duration-300'>
                    Leaderboard
                </Link>

                {/* Show Dashboard link for authenticated users */}
                {status === 'authenticated' && role && (
                    <Link
                        href={isRecruiter ? '/dashboard/recruiter' : '/dashboard/candidate'}
                        className='font-semibold text-gray-700 hover:text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 transition-all duration-300'
                    >
                        Dashboard
                    </Link>
                )}

                {
                    status === 'authenticated' ? (
                        <div className='flex flex-row gap-3 items-center'>
                            <Link href='/profile'>
                                <div className='cursor-pointer rounded-lg flex flex-row gap-2 px-3 py-2 hover:bg-blue-50 transition-all duration-300 group'>
                                    <FaUser className="h-5 w-5 text-gray-600 group-hover:text-blue-600 transition-colors" />
                                    <p className='text-gray-700 group-hover:text-blue-600 font-medium transition-colors'>{session.user?.name}</p>
                                </div>
                            </Link>
                            <button
                                onClick={() => signOut({ callbackUrl: '/' })}
                                className='px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-semibold transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-lg'
                            >
                                Logout
                            </button>
                        </div>
                    ) : (
                        <button
                            onClick={() => handlelogin()}
                            className='px-6 py-2 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white rounded-lg font-semibold transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-lg'
                        >
                            Login
                        </button>
                    )
                }
            </div>

            {/* For mobile */}
            <button
                aria-label="menu-toggle"
                className="lg:hidden flex flex-col gap-1 justify-center items-center cursor-pointer"
                onClick={toggleMenu}
            >
                {menuOpen ? (<FaTimes className='text-white text-xl m-3' />) : (<FaBars className='text-white text-xl m-3' />)}
            </button>
            {menuOpen && (
                <div
                    ref={menuRef}
                    className="absolute top-full left-0 w-full bg-white border-b border-gray-200 shadow-lg flex flex-col items-start px-6 py-6 space-y-4 lg:hidden"
                >
                    {/* Only show Interview link for candidates */}
                    {!isRecruiter && (
                        <Link href='/interview' className="w-full">
                            <div className="font-semibold text-gray-700 hover:text-blue-600 py-3 border-b border-gray-200 transition-colors">
                                Interview
                            </div>
                        </Link>
                    )}

                    <div className="font-semibold w-full">
                        <div onClick={toggleServices} className='flex flex-row w-full justify-between items-center py-3 border-b border-gray-200 cursor-pointer text-gray-700 hover:text-blue-600 transition-colors'>
                            <span>Services</span>
                            {ServicesOpen ? (<FaChevronDown className="text-lg transition-transform" />) : (<FaChevronRight className="text-lg transition-transform" />)}
                        </div>

                        {ServicesOpen && (
                            <div className="mt-4 space-y-4 pl-4">
                                {
                                    data.name.map((item, idx) => (
                                        <Link key={idx} href={data.redir[idx]}>
                                            <div className="flex flex-row items-start gap-3 p-3 rounded-lg hover:bg-blue-50 transition-all">
                                                <div className="p-2 bg-blue-100 rounded-lg">
                                                    <img className='h-5 w-5' src={data.photos[idx]} alt={item} />
                                                </div>
                                                <div className='flex flex-col'>
                                                    <span className='text-base font-semibold text-gray-800'>{item}</span>
                                                    <p className='text-xs text-gray-500 mt-1'>{data.about[idx]}</p>
                                                </div>
                                            </div>
                                        </Link>
                                    ))
                                }
                            </div>
                        )}
                    </div>

                    <Link href='/jobs' className="w-full">
                        <div className="font-semibold text-gray-700 hover:text-blue-600 py-3 border-b border-gray-200 transition-colors">
                            Jobs
                        </div>
                    </Link>

                    <Link href='/leaderboard' className="w-full">
                        <div className="font-semibold text-gray-700 hover:text-blue-600 py-3 border-b border-gray-200 transition-colors">
                            Leaderboard
                        </div>
                    </Link>

                    {/* Show Dashboard link for authenticated users */}
                    {status === 'authenticated' && role && (
                        <Link href={isRecruiter ? '/dashboard/recruiter' : '/dashboard/candidate'} className="w-full">
                            <div className="font-semibold text-gray-700 hover:text-blue-600 py-3 border-b border-gray-200 transition-colors">
                                Dashboard
                            </div>
                        </Link>
                    )}

                    {status === 'authenticated' ? (
                        <>
                            <Link href='/profile' className="w-full">
                                <div className='flex flex-row gap-3 items-center py-3 border-b border-gray-200 text-gray-700 hover:text-blue-600 transition-colors'>
                                    <FaUser className="text-lg" />
                                    <p className="font-semibold">Profile</p>
                                </div>
                            </Link>
                            <button
                                onClick={() => signOut({ callbackUrl: '/' })}
                                className='w-full font-semibold bg-red-500 hover:bg-red-600 px-4 py-3 rounded-lg transition-all duration-300 text-white shadow-md hover:shadow-lg'
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <button
                            onClick={() => handlelogin()}
                            className='w-full font-semibold bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 px-4 py-3 rounded-lg transition-all duration-300 text-white shadow-md hover:shadow-lg'
                        >
                            Login
                        </button>
                    )}
                </div>
            )}
        </div>
    )
}

export default Header