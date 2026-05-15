// src/app/components/experience/ExperienceSection.jsx
import { useState, useEffect } from 'react';
import { FaPlus, FaBriefcase } from 'react-icons/fa';
import ExperienceForm from './ExperienceForm';
import ExperienceItem from './ExperienceItem';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { useSession } from 'next-auth/react';

// Define types
type CurrentUser = {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
};

interface Experience {
  _id: string;
  title: string;
  company: string;
  startDate: string;
  endDate?: string;
  current: boolean;
  description: string;
}

export const ExperienceSection = () => {
  const { user, loading: userLoading } = useCurrentUser();
  const { data: session, status: authStatus } = useSession();
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingExperience, setEditingExperience] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Use user.id from the new hook structure
  const userId = (user as CurrentUser | null)?.id || session?.user?.id;

  useEffect(() => {
    const fetchExperiences = async () => {
      if (userLoading || authStatus !== 'authenticated' || !userId) {
        return;
      }

      try {
        const response = await fetch(`/api/experiences?userId=${userId}`);

        if (response.ok) {
          const data = await response.json();
          setExperiences(data.experiences || []);
        }
      } catch (error) {
        console.error('Error fetching experiences:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchExperiences();
  }, [userId, userLoading, authStatus]);

  const handleAddExperience = (newExperience) => {
    setExperiences([...experiences, newExperience]);
    setIsFormOpen(false);
  };

  const handleUpdateExperience = (updatedExperience) => {
    setExperiences(experiences.map(exp =>
      exp._id === updatedExperience._id ? updatedExperience : exp
    ));
    setEditingExperience(null);
  };

  const handleDeleteExperience = async (id) => {
    try {
      const response = await fetch(`/api/experiences/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setExperiences(experiences.filter(exp => exp._id !== id));
      }
    } catch (error) {
      console.error('Error deleting experience:', error);
    }
  };

  const handleEdit = (experience) => {
    setEditingExperience(experience);
    setIsFormOpen(true);
  };

  return (
    <div className="bg-gradient-to-br from-white to-yellow-50 p-6 rounded-2xl shadow-lg border border-yellow-100 relative overflow-hidden">
      {/* Decorative Element */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-yellow-200 to-transparent rounded-full -mr-16 -mt-16 opacity-50"></div>
      
      <div className="flex justify-between items-center mb-6 relative z-10">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-r from-yellow-500 to-orange-400 p-3 rounded-xl">
            <FaBriefcase className="text-white text-xl" />
          </div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">Work Experience</h2>
        </div>
        <button
          onClick={() => {
            setEditingExperience(null);
            setIsFormOpen(true);
          }}
          className="bg-gradient-to-r from-yellow-500 to-orange-400 text-white p-3 rounded-full hover:shadow-lg transition-all flex items-center gap-2"
        >
          <FaPlus />
          <span className="text-sm font-medium pr-1">Add</span>
        </button>
      </div>

      <div className="relative z-10">
        {isLoading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-yellow-500"></div>
          </div>
        ) : experiences.length === 0 ? (
          <p className="text-gray-500 bg-white/50 p-4 rounded-lg text-center">
            💼 Click the + button to add your work experience
          </p>
        ) : (
          <div className="space-y-4">
            {experiences.map((experience) => (
              <ExperienceItem
                key={experience._id}
                experience={experience}
                onEdit={() => handleEdit(experience)}
                onDelete={() => handleDeleteExperience(experience._id)}
              />
            ))}
          </div>
        )}
      </div>

      {isFormOpen && (
        <ExperienceForm
          onClose={() => {
            setIsFormOpen(false);
            setEditingExperience(null);
          }}
          onSave={editingExperience ? handleUpdateExperience : handleAddExperience}
          userId={userId}
          initialData={editingExperience}
        />
      )}
    </div>
  );
};