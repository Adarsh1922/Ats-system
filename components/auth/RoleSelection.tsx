'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { UserCircle, Briefcase, CheckCircle2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface RoleSelectionProps {
  onRoleSelect: (role: 'candidate' | 'recruiter') => Promise<void>;
  isLoading?: boolean;
}

export default function RoleSelection({ onRoleSelect, isLoading = false }: RoleSelectionProps) {
  const [selectedRole, setSelectedRole] = useState<'candidate' | 'recruiter' | null>(null);
  const [error, setError] = useState<string>('');

  const handleRoleClick = (role: 'candidate' | 'recruiter') => {
    if (!isLoading) {
      setSelectedRole(role);
      setError('');
    }
  };

  const handleConfirm = async () => {
    if (!selectedRole) {
      setError('Please select a role');
      return;
    }

    try {
      setError('');
      await onRoleSelect(selectedRole);
    } catch (err) {
      setError('Failed to set role. Please try again.');
      console.error('Role selection error:', err);
    }
  };

  const roles = [
    {
      id: 'candidate' as const,
      title: 'Candidate',
      description: 'Browse jobs, take interviews, and showcase your skills',
      icon: UserCircle,
      features: [
        'Browse and apply for jobs',
        'Take skill assessments',
        'View your rankings',
        'Track application history',
      ],
    },
    {
      id: 'recruiter' as const,
      title: 'Recruiter',
      description: 'Post jobs, evaluate candidates, and find top talent',
      icon: Briefcase,
      features: [
        'Post job openings',
        'View candidate leaderboards',
        'Access detailed analytics',
        'Manage applications',
      ],
    },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-5xl"
      >
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            Welcome! Choose Your Role
          </h1>
          <p className="text-lg text-gray-600">
            Select how you'd like to use the platform
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {roles.map((role) => {
            const Icon = role.icon;
            const isSelected = selectedRole === role.id;

            return (
              <motion.div
                key={role.id}
                whileHover={{ scale: isLoading ? 1 : 1.02 }}
                whileTap={{ scale: isLoading ? 1 : 0.98 }}
                onClick={() => handleRoleClick(role.id)}
                className={`
                  relative cursor-pointer rounded-2xl border-2 p-8 transition-all
                  ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50 shadow-lg'
                      : 'border-gray-200 bg-white hover:border-blue-300 hover:shadow-md'
                  }
                  ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}
                `}
              >
                {isSelected && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute top-4 right-4"
                  >
                    <CheckCircle2 className="w-8 h-8 text-blue-600" />
                  </motion.div>
                )}

                <div className="flex flex-col items-center text-center">
                  <div
                    className={`
                    w-20 h-20 rounded-full flex items-center justify-center mb-4
                    ${isSelected ? 'bg-blue-600' : 'bg-gray-100'}
                  `}
                  >
                    <Icon
                      className={`w-10 h-10 ${
                        isSelected ? 'text-white' : 'text-gray-600'
                      }`}
                    />
                  </div>

                  <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    {role.title}
                  </h2>
                  <p className="text-gray-600 mb-6">{role.description}</p>

                  <div className="w-full space-y-3">
                    {role.features.map((feature, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-start gap-2 text-left"
                      >
                        <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <span className="text-sm text-gray-700">{feature}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center mb-4"
          >
            <p className="text-red-600 text-sm">{error}</p>
          </motion.div>
        )}

        <div className="flex justify-center">
          <Button
            onClick={handleConfirm}
            disabled={!selectedRole || isLoading}
            className="px-12 py-6 text-lg font-semibold bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Setting up your account...
              </>
            ) : (
              'Continue'
            )}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
