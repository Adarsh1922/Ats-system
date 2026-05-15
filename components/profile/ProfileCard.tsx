//@ts-nocheck
'use client';
import React, { useState, useRef } from 'react'
import { FaMapMarkerAlt, FaPencilAlt, FaCamera, FaSave, FaTimes } from 'react-icons/fa';
import { BsGenderAmbiguous, BsCalendarDate, BsTelephone } from 'react-icons/bs';
import { MdEmail } from 'react-icons/md';
import Link from 'next/link';
import { UserProfile } from '@/lib/userProfile';

interface ProfileCardProps {
  profile: UserProfile | null;
  onUpdate: (updates: Partial<UserProfile>) => Promise<void>;
}

const ProfileCard = ({ profile, onUpdate }: ProfileCardProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [localImageUrl, setLocalImageUrl] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: profile?.name || '',
    phone: profile?.phone || '',
    dateOfBirth: profile?.dateOfBirth || '',
    gender: profile?.gender || '',
    location: profile?.location || '',
  });

  const handleSave = async () => {
    await onUpdate(formData);
    setIsEditing(false);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      // Upload to MongoDB via API
      const uploadFormData = new FormData();
      uploadFormData.append('image', file);

      const response = await fetch('/api/profile/upload', {
        method: 'POST',
        body: uploadFormData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Upload failed');
      }

      const result = await response.json();
      console.log('Upload result:', result);

      // Save the clean URL (no query params) to MongoDB so proctoring service
      // can resolve it as a valid filesystem path
      await onUpdate({
        image: result.imageUrl,
      });

      // Use timestamped URL locally to bust the browser cache for immediate display
      setLocalImageUrl(`${result.imageUrl}?t=${Date.now()}`);

      // Reset file input to allow re-selecting the same file
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error: any) {
      console.error('Upload failed:', error);
      alert('Upload failed: ' + error.message);
    } finally {
      setIsUploading(false);
    }
  };

  const primaryEducation = profile?.education?.[0];

  return (
    <div>
      {/* Actual Profile */}
      <div className='mx-auto my-12 w-[90vw] border rounded-2xl bg-gradient-to-br from-white to-blue-50 shadow-lg flex flex-row relative overflow-hidden'>
        {/* Decorative Background Pattern */}
        <div className='absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-blue-100 to-transparent rounded-full -mr-32 -mt-32 opacity-50'></div>

        {/* Edit Button */}
        {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            className='absolute top-4 right-4 bg-gradient-to-r from-blue-500 to-cyan-400 text-white p-3 rounded-full hover:shadow-lg transition-all z-10 flex items-center gap-2'
            title='Edit Profile'
          >
            <FaPencilAlt />
            <span className='text-sm font-medium pr-1'>Edit</span>
          </button>
        ) : (
          <div className='absolute top-4 right-4 flex gap-2 z-10'>
            <button
              onClick={handleSave}
              className='bg-green-500 text-white px-4 py-2 rounded-full hover:bg-green-600 transition-colors flex items-center gap-2'
            >
              <FaSave /> Save
            </button>
            <button
              onClick={() => {
                setFormData({
                  name: profile?.name || '',
                  phone: profile?.phone || '',
                  dateOfBirth: profile?.dateOfBirth || '',
                  gender: profile?.gender || '',
                  location: profile?.location || '',
                });
                setIsEditing(false);
              }}
              className='bg-gray-500 text-white px-4 py-2 rounded-full hover:bg-gray-600 transition-colors flex items-center gap-2'
            >
              <FaTimes /> Cancel
            </button>
          </div>
        )}

        <div className='w-[20%] ml-10 flex items-center justify-center my-4 relative'>
          <div className='relative group'>
            <img
              className='h-44 w-44 rounded-full object-cover border-4 border-white shadow-xl'
              src={localImageUrl || profile?.image || '/images/bg.png'}
              alt='Profile'
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className='absolute bottom-2 right-2 bg-gradient-to-r from-blue-500 to-cyan-400 text-white p-3 rounded-full hover:shadow-lg transition-all opacity-0 group-hover:opacity-100'
              title='Change Profile Picture'
            >
              {isUploading ? (
                <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></div>
              ) : (
                <FaCamera />
              )}
            </button>
            {isUploading && (
              <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 bg-white px-3 py-1 rounded-full shadow-lg text-xs font-medium text-blue-600 whitespace-nowrap">
                Uploading...
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </div>
        </div>
        <div className='flex flex-col w-[65%] relative z-10'>
          <div className='flex flex-col py-5 px-5 my-4'>
            {isEditing ? (
              <input
                type='text'
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className='text-3xl font-bold border-b-2 border-blue-500 focus:outline-none mb-2 bg-transparent'
                placeholder='Your Name'
              />
            ) : (
              <h1 className='text-3xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent'>
                {profile?.name || 'N/A'}
              </h1>
            )}
            <h2 className='text-xl font-semibold pt-2 text-blue-600'>{primaryEducation?.degree || 'N/A'}</h2>
            <h3 className='text-lg text-gray-600'>{primaryEducation?.institution || 'N/A'}</h3>
          </div>
          <div className='grid grid-cols-2 gap-6 py-5 px-5'>
            {/* Left Column */}
            <div className='space-y-5'>
              <div className='flex items-center gap-3 bg-white/50 p-3 rounded-lg backdrop-blur-sm'>
                <div className='bg-gradient-to-r from-blue-500 to-cyan-400 p-2 rounded-lg'>
                  <FaMapMarkerAlt className='text-white text-lg' />
                </div>
                <div className='flex-1'>
                  <p className='text-xs text-gray-500 font-medium'>Location</p>
                  {isEditing ? (
                    <input
                      type='text'
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      className='text-sm font-medium border-b border-gray-300 focus:outline-none focus:border-blue-500 w-full bg-transparent'
                      placeholder='Your Location'
                    />
                  ) : (
                    <span className='text-sm font-medium text-gray-800'>{profile?.location || 'N/A'}</span>
                  )}
                </div>
              </div>

              <div className='flex items-center gap-3 bg-white/50 p-3 rounded-lg backdrop-blur-sm'>
                <div className='bg-gradient-to-r from-purple-500 to-pink-400 p-2 rounded-lg'>
                  <BsGenderAmbiguous className='text-white text-lg' />
                </div>
                <div className='flex-1'>
                  <p className='text-xs text-gray-500 font-medium'>Gender</p>
                  {isEditing ? (
                    <select
                      value={formData.gender}
                      onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                      className='text-sm font-medium border-b border-gray-300 focus:outline-none focus:border-blue-500 w-full bg-transparent'
                    >
                      <option value=''>Select</option>
                      <option value='Male'>Male</option>
                      <option value='Female'>Female</option>
                      <option value='Other'>Other</option>
                    </select>
                  ) : (
                    <span className='text-sm font-medium text-gray-800'>{profile?.gender || 'N/A'}</span>
                  )}
                </div>
              </div>

              <div className='flex items-center gap-3 bg-white/50 p-3 rounded-lg backdrop-blur-sm'>
                <div className='bg-gradient-to-r from-green-500 to-teal-400 p-2 rounded-lg'>
                  <BsCalendarDate className='text-white text-lg' />
                </div>
                <div className='flex-1'>
                  <p className='text-xs text-gray-500 font-medium'>Date of Birth</p>
                  {isEditing ? (
                    <input
                      type='date'
                      value={formData.dateOfBirth}
                      onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                      className='text-sm font-medium border-b border-gray-300 focus:outline-none focus:border-blue-500 w-full bg-transparent'
                    />
                  ) : (
                    <span className='text-sm font-medium text-gray-800'>
                      {profile?.dateOfBirth ? new Date(profile.dateOfBirth).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A'}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className='space-y-5'>
              <div className='flex items-center gap-3 bg-white/50 p-3 rounded-lg backdrop-blur-sm'>
                <div className='bg-gradient-to-r from-orange-500 to-red-400 p-2 rounded-lg'>
                  <BsTelephone className='text-white text-lg' />
                </div>
                <div className='flex-1'>
                  <p className='text-xs text-gray-500 font-medium'>Phone</p>
                  {isEditing ? (
                    <input
                      type='tel'
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className='text-sm font-medium border-b border-gray-300 focus:outline-none focus:border-blue-500 w-full bg-transparent'
                      placeholder='Phone Number'
                    />
                  ) : (
                    <span className='text-sm font-medium text-gray-800'>{profile?.phone || 'N/A'}</span>
                  )}
                </div>
              </div>

              <div className='flex items-center gap-3 bg-white/50 p-3 rounded-lg backdrop-blur-sm'>
                <div className='bg-gradient-to-r from-indigo-500 to-blue-400 p-2 rounded-lg'>
                  <MdEmail className='text-white text-lg' />
                </div>
                <div className='flex-1'>
                  <p className='text-xs text-gray-500 font-medium'>Email</p>
                  <span className='text-sm font-medium text-gray-800'>{profile?.email || 'N/A'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className='w-[50%] mx-5 relative flex justify-center items-center my-4 rounded-lg border-red-500'>

          <div className='absolute inset-0'>
            <img
              src='/images/leaderboard.jpg'
              alt='Leaderboard Background'
              className='w-full h-full rounded-lg object-cover'
            />

            <div className='absolute rounded-lg inset-0 bg-black/40'></div>
          </div>

          {/* Content Container */}
          <div className='relative z-10 h-full flex flex-col justify-center items-center text-white p-6 text-center'>
            <h2 className='text-3xl font-bold mb-3 text-blue-500'>
              Global Rankings
            </h2>

            <p className='text-lg mb-6 max-w-sm opacity-90'>
              Compete with students worldwide and showcase your skills. Rise through the ranks and become a top performer!
            </p>

            <Link
              href="/leaderboard"
              className='bg-gradient-to-r from-purple-600 to-blue-500 hover:from-purple-700 hover:to-blue-600 
         px-8 py-3 rounded-full font-semibold shadow-lg 
         transition-all duration-300 hover:scale-100' // Removed transform and set hover:scale-100
            >
              View Leaderboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProfileCard