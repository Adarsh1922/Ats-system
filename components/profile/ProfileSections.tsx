//@ts-nocheck
'use client';
import { useState, useEffect, useRef } from 'react';
import { FaPlus, FaTimes, FaSearch } from 'react-icons/fa';

export const KeySkills = ({ profile, onUpdate }: SectionProps) => {
  const [skills, setSkills] = useState(profile?.skills || []);
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [availableSkills] = useState([
    'JavaScript', 'React', 'TypeScript', 'HTML', 'CSS',
    'Node.js', 'Express', 'MongoDB', 'SQL', 'Python',
    'UI/UX Design', 'Docker', 'AWS', 'Git', 'Redux',
    'Java', 'C++', 'Angular', 'Vue.js', 'Django', 'Flask',
    'PostgreSQL', 'Redis', 'Kubernetes', 'CI/CD', 'GraphQL'
  ]);
  const modalRef = useRef(null);

  const filteredSkills = availableSkills.filter(skill =>
    skill.toLowerCase().includes(searchTerm.toLowerCase()) &&
    !skills.includes(skill)
  );

  const addSkill = async (skill) => {
    const updatedSkills = [...skills, skill];
    setSkills(updatedSkills);
    await onUpdate({ skills: updatedSkills });
  };

  const removeSkill = async (skillToRemove) => {
    const updatedSkills = skills.filter(skill => skill !== skillToRemove);
    setSkills(updatedSkills);
    await onUpdate({ skills: updatedSkills });
  };

  // Close modal when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (modalRef.current && !modalRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className="bg-gradient-to-br from-white to-cyan-50 p-6 rounded-2xl shadow-lg border border-cyan-100 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-cyan-200 to-transparent rounded-full -mr-16 -mt-16 opacity-50"></div>

      <div className="flex justify-between items-center mb-4 relative z-10">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-r from-cyan-500 to-blue-400 p-3 rounded-xl">
            <FaLightbulb className="text-white text-xl" />
          </div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">Key Skills</h2>
        </div>
        <button
          onClick={() => setIsOpen(true)}
          className="bg-gradient-to-r from-cyan-500 to-blue-400 text-white p-3 rounded-full hover:shadow-lg transition-all flex items-center gap-2"
        >
          <FaPlus />
          <span className="text-sm font-medium pr-1">Add</span>
        </button>
      </div>

      <div className="relative z-10">
        {skills.length === 0 ? (
          <p className="text-gray-500 bg-white/50 p-4 rounded-lg">💡 Click the + button to add your skills</p>
        ) : (
          <div className="flex flex-wrap gap-3">
            {skills.map((skill) => (
              <div
                key={skill}
                className="bg-gradient-to-r from-cyan-100 to-blue-100 rounded-full px-4 py-2 flex items-center gap-2 hover:shadow-md transition-shadow group"
              >
                <span className="font-medium text-cyan-800">{skill}</span>
                <button
                  onClick={() => removeSkill(skill)}
                  className="text-cyan-600 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                >
                  <FaTimes size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Skills Selector Modal */}
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 backdrop-blur-sm">
          <div
            ref={modalRef}
            className="bg-gradient-to-br from-white to-cyan-50 rounded-2xl shadow-2xl w-full max-w-md m-4 max-h-[80vh] flex flex-col border border-cyan-200"
          >
            <div className="p-5 border-b border-cyan-200 flex justify-between items-center bg-gradient-to-r from-cyan-500 to-blue-400 rounded-t-2xl">
              <h3 className="font-bold text-xl text-white flex items-center gap-2">
                <FaLightbulb /> Add Skills
              </h3>
              <button
                onClick={() => setIsOpen(false)}
                className="text-white hover:text-gray-200 transition-colors"
              >
                <FaTimes size={20} />
              </button>
            </div>

            <div className="p-4 border-b border-cyan-100">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaSearch className="text-cyan-400" />
                </div>
                <input
                  type="text"
                  placeholder="Search skills..."
                  className="pl-10 pr-4 py-3 border-2 border-cyan-200 rounded-xl w-full focus:ring-2 focus:ring-cyan-500 focus:outline-none bg-white/80 backdrop-blur-sm"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div className="overflow-y-auto flex-1 p-4">
              {filteredSkills.length === 0 ? (
                <p className="text-gray-500 text-center py-8 bg-white/50 rounded-lg">No matching skills found</p>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  {filteredSkills.map((skill) => (
                    <button
                      key={skill}
                      onClick={() => {
                        addSkill(skill);
                        setSearchTerm('');
                      }}
                      className="text-left px-4 py-3 rounded-xl hover:bg-gradient-to-r hover:from-cyan-100 hover:to-blue-100 flex items-center gap-2 transition-all bg-white/70 backdrop-blur-sm border border-cyan-100 hover:border-cyan-300 hover:shadow-md"
                    >
                      <span className="text-cyan-600 font-bold">+</span>
                      <span className="font-medium text-gray-700">{skill}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="p-4 border-t border-cyan-100 flex justify-end bg-white/50">
              <button
                onClick={() => setIsOpen(false)}
                className="bg-gradient-to-r from-cyan-500 to-blue-400 text-white px-6 py-3 rounded-xl hover:shadow-lg transition-all font-medium"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React from 'react';
import { FaPencilAlt, FaUser, FaGraduationCap, FaBriefcase, FaLightbulb, FaFileAlt, FaCog, FaLanguage } from 'react-icons/fa';
import { UserProfile } from '@/lib/userProfile';

interface SectionProps {
  profile: UserProfile | null;
  onUpdate: (updates: Partial<UserProfile>) => Promise<void>;
}

export const ProfileSummary = ({ profile, onUpdate }: SectionProps) => {
  const [isEditing, setIsEditing] = React.useState(false);
  const [summary, setSummary] = React.useState(profile?.summary || '');

  const handleSave = async () => {
    await onUpdate({ summary });
    setIsEditing(false);
  };

  return (
    <div className="bg-gradient-to-br from-white to-blue-50 p-6 rounded-2xl shadow-lg border border-blue-100 relative overflow-hidden">
      {/* Decorative Element */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-200 to-transparent rounded-full -mr-16 -mt-16 opacity-50"></div>

      <div className="flex justify-between items-center mb-4 relative z-10">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-r from-blue-500 to-cyan-400 p-3 rounded-xl">
            <FaUser className="text-white text-xl" />
          </div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">Profile Summary</h2>
        </div>
        <button
          onClick={() => setIsEditing(!isEditing)}
          className="bg-gradient-to-r from-blue-500 to-cyan-400 text-white p-2 rounded-full hover:shadow-lg transition-all"
        >
          <FaPencilAlt />
        </button>
      </div>

      {isEditing ? (
        <div className="relative z-10">
          <textarea
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="w-full p-4 border-2 border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none min-h-[150px] bg-white/80 backdrop-blur-sm"
            placeholder="Write a brief summary about yourself..."
          />
          <div className="flex gap-3 mt-3">
            <button
              onClick={handleSave}
              className="bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600 font-medium transition-colors"
            >
              Save
            </button>
            <button
              onClick={() => {
                setSummary(profile?.summary || '');
                setIsEditing(false);
              }}
              className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600 font-medium transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <p className="text-gray-700 leading-relaxed relative z-10 bg-white/50 p-4 rounded-lg backdrop-blur-sm">
          {profile?.summary || '💡 Click the edit button to add your professional summary'}
        </p>
      )}
    </div>
  );
};

export const Education = ({ profile, onUpdate }: SectionProps) => {
  const [isEditing, setIsEditing] = React.useState(false);
  const [education, setEducation] = React.useState(profile?.education || []);
  const [newEdu, setNewEdu] = React.useState({ degree: '', institution: '', graduationYear: '', cgpa: '' });

  const handleAdd = () => {
    if (newEdu.degree && newEdu.institution) {
      setEducation([...education, newEdu]);
      setNewEdu({ degree: '', institution: '', graduationYear: '', cgpa: '' });
    }
  };

  const handleRemove = (index: number) => {
    setEducation(education.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    await onUpdate({ education });
    setIsEditing(false);
  };

  return (
    <div className="bg-gradient-to-br from-white to-purple-50 p-6 rounded-2xl shadow-lg border border-purple-100 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-200 to-transparent rounded-full -mr-16 -mt-16 opacity-50"></div>

      <div className="flex justify-between items-center mb-4 relative z-10">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-r from-purple-500 to-pink-400 p-3 rounded-xl">
            <FaGraduationCap className="text-white text-xl" />
          </div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">Education</h2>
        </div>
        <button
          onClick={() => setIsEditing(!isEditing)}
          className="bg-gradient-to-r from-purple-500 to-pink-400 text-white p-2 rounded-full hover:shadow-lg transition-all"
        >
          <FaPencilAlt />
        </button>
      </div>

      {isEditing ? (
        <div className="space-y-4">
          {education.map((edu, index) => (
            <div key={index} className="border p-4 rounded-lg">
              <div className="flex justify-between">
                <div>
                  <p className="text-xl font-semibold">{edu.degree}</p>
                  <p className="text-lg text-gray-600">{edu.institution}</p>
                  <p className="text-sm text-gray-500">Graduating in {edu.graduationYear}</p>
                  {edu.cgpa && <p className="text-sm text-gray-500">CGPA: {edu.cgpa}</p>}
                </div>
                <button
                  onClick={() => handleRemove(index)}
                  className="text-red-500 hover:text-red-700"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}

          <div className="border-2 border-dashed p-4 rounded-lg space-y-3">
            <input
              type="text"
              placeholder="Degree (e.g., B.Tech/B.E.)"
              value={newEdu.degree}
              onChange={(e) => setNewEdu({ ...newEdu, degree: e.target.value })}
              className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
            <input
              type="text"
              placeholder="Institution"
              value={newEdu.institution}
              onChange={(e) => setNewEdu({ ...newEdu, institution: e.target.value })}
              className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
            <div className="flex gap-3">
              <input
                type="text"
                placeholder="Graduation Year"
                value={newEdu.graduationYear}
                onChange={(e) => setNewEdu({ ...newEdu, graduationYear: e.target.value })}
                className="flex-1 p-2 border rounded focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <input
                type="text"
                placeholder="CGPA (optional)"
                value={newEdu.cgpa}
                onChange={(e) => setNewEdu({ ...newEdu, cgpa: e.target.value })}
                className="flex-1 p-2 border rounded focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
            <button
              onClick={handleAdd}
              className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
            >
              Add Education
            </button>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleSave}
              className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600"
            >
              Save
            </button>
            <button
              onClick={() => {
                setEducation(profile?.education || []);
                setIsEditing(false);
              }}
              className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4 relative z-10">
          {profile?.education && profile.education.length > 0 ? (
            profile.education.map((edu, index) => (
              <div key={index} className="bg-white/70 backdrop-blur-sm p-4 rounded-xl border-l-4 border-purple-500 hover:shadow-md transition-shadow">
                <p className="text-xl font-bold text-gray-800">{edu.degree}</p>
                <p className="text-lg text-purple-600 font-medium mt-1">{edu.institution}</p>
                <div className="flex gap-4 mt-2">
                  <p className="text-sm text-gray-600">📅 Graduating in {edu.graduationYear}</p>
                  {edu.cgpa && <p className="text-sm text-gray-600">🎯 CGPA: {edu.cgpa}</p>}
                </div>
              </div>
            ))
          ) : (
            <p className="text-gray-500 bg-white/50 p-4 rounded-lg">🎓 Click the edit button to add your education</p>
          )}
        </div>
      )}
    </div>
  );
};


export const Projects = ({ profile, onUpdate }: SectionProps) => {
  const [isEditing, setIsEditing] = React.useState(false);
  const [projects, setProjects] = React.useState(profile?.projects || []);
  const [newProject, setNewProject] = React.useState({
    title: '',
    description: '',
    technologies: [] as string[],
    link: '',
  });

  const handleAdd = () => {
    if (newProject.title && newProject.description) {
      setProjects([...projects, newProject]);
      setNewProject({ title: '', description: '', technologies: [], link: '' });
    }
  };

  const handleRemove = (index: number) => {
    setProjects(projects.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    await onUpdate({ projects });
    setIsEditing(false);
  };

  return (
    <div className="bg-gradient-to-br from-white to-green-50 p-6 rounded-2xl shadow-lg border border-green-100 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-green-200 to-transparent rounded-full -mr-16 -mt-16 opacity-50"></div>

      <div className="flex justify-between items-center mb-4 relative z-10">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-r from-green-500 to-teal-400 p-3 rounded-xl">
            <FaLightbulb className="text-white text-xl" />
          </div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">Projects</h2>
        </div>
        <button
          onClick={() => setIsEditing(!isEditing)}
          className="bg-gradient-to-r from-green-500 to-teal-400 text-white p-2 rounded-full hover:shadow-lg transition-all"
        >
          <FaPencilAlt />
        </button>
      </div>

      {isEditing ? (
        <div className="space-y-4">
          {projects.map((project, index) => (
            <div key={index} className="border p-4 rounded-lg">
              <div className="flex justify-between">
                <div className="flex-1">
                  <p className="text-xl font-semibold">{project.title}</p>
                  <p className="text-gray-600 mt-2">{project.description}</p>
                  {project.technologies.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {project.technologies.map((tech, i) => (
                        <span key={i} className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                  {project.link && (
                    <a href={project.link} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline text-sm mt-2 block">
                      View Project
                    </a>
                  )}
                </div>
                <button
                  onClick={() => handleRemove(index)}
                  className="text-red-500 hover:text-red-700 ml-4"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}

          <div className="border-2 border-dashed p-4 rounded-lg space-y-3">
            <input
              type="text"
              placeholder="Project Title"
              value={newProject.title}
              onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
              className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
            <textarea
              placeholder="Project Description"
              value={newProject.description}
              onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
              className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 focus:outline-none min-h-[100px]"
            />
            <input
              type="text"
              placeholder="Project Link (optional)"
              value={newProject.link}
              onChange={(e) => setNewProject({ ...newProject, link: e.target.value })}
              className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
            <button
              onClick={handleAdd}
              className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
            >
              Add Project
            </button>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleSave}
              className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600"
            >
              Save
            </button>
            <button
              onClick={() => {
                setProjects(profile?.projects || []);
                setIsEditing(false);
              }}
              className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4 relative z-10">
          {profile?.projects && profile.projects.length > 0 ? (
            profile.projects.map((project, index) => (
              <div key={index} className="bg-white/70 backdrop-blur-sm p-5 rounded-xl border-l-4 border-green-500 hover:shadow-md transition-shadow">
                <p className="text-xl font-bold text-gray-800">{project.title}</p>
                <p className="text-gray-700 mt-2 leading-relaxed">{project.description}</p>
                {project.technologies && project.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {project.technologies.map((tech, i) => (
                      <span key={i} className="bg-gradient-to-r from-green-100 to-teal-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
                {project.link && (
                  <a href={project.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-green-600 hover:text-green-700 font-medium text-sm mt-3">
                    🔗 View Project →
                  </a>
                )}
              </div>
            ))
          ) : (
            <p className="text-gray-500 bg-white/50 p-4 rounded-lg">💡 Click the edit button to add your projects</p>
          )}
        </div>
      )}
    </div>
  );
};

export const Resume = ({ profile, onUpdate }: SectionProps) => {
  const [isUploading, setIsUploading] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const [error, setError] = React.useState<Error | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploading(true);
      setError(null);
      setProgress(50); // Fake progress

      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', 'resume');

      const response = await fetch('/api/profile/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Upload failed');
      }

      const result = await response.json();
      setProgress(100);

      const resumeUrlWithTimestamp = `${result.url}?t=${Date.now()}`;

      // Update profile with new resume URL
      await onUpdate({
        resumeUrl: resumeUrlWithTimestamp,
        resumeFileName: result.fileName
      });

      // Reset file input to allow re-selecting the same file
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error: any) {
      console.error('Upload failed:', error);
      setError(error);
      alert('Upload failed: ' + error.message);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-white to-orange-50 p-6 rounded-2xl shadow-lg border border-orange-100 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-orange-200 to-transparent rounded-full -mr-16 -mt-16 opacity-50"></div>

      <div className="flex items-center gap-3 mb-4 relative z-10">
        <div className="bg-gradient-to-r from-orange-500 to-red-400 p-3 rounded-xl">
          <FaFileAlt className="text-white text-xl" />
        </div>
        <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">Resume</h2>
      </div>

      <div className="relative z-10">
        {profile?.resumeUrl ? (
          <div className="space-y-4 bg-white/70 backdrop-blur-sm p-4 rounded-xl">
            <p className="text-gray-700 font-medium">✅ Your resume is uploaded</p>

            {/* Progress bar */}
            {isUploading && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Uploading...</span>
                  <span>{progress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-orange-500 h-full transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Error display */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-red-600 text-sm">{error.message}</p>
              </div>
            )}

            <div className="flex gap-3">
              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-gradient-to-r from-orange-500 to-red-400 text-white px-6 py-2 rounded-lg hover:shadow-lg transition-all font-medium"
              >
                📄 View Resume
              </a>
              <label className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600 cursor-pointer font-medium transition-colors">
                {isUploading ? '⏳ Uploading...' : '🔄 Replace'}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleFileUpload}
                  className="hidden"
                  disabled={isUploading}
                />
              </label>
            </div>
          </div>
        ) : (
          <div className="bg-white/50 p-4 rounded-lg space-y-4">
            <p className="text-gray-500">📄 Upload your resume (PDF, DOC, DOCX - Max 10MB)</p>

            {/* Progress bar */}
            {isUploading && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Uploading...</span>
                  <span>{progress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-orange-500 h-full transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Error display */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-red-600 text-sm">{error.message}</p>
              </div>
            )}

            <label className="bg-gradient-to-r from-orange-500 to-red-400 text-white px-6 py-3 rounded-lg hover:shadow-lg cursor-pointer inline-block font-medium transition-all">
              {isUploading ? '⏳ Uploading...' : '📤 Upload Resume'}
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleFileUpload}
                className="hidden"
                disabled={isUploading}
              />
            </label>
          </div>
        )}
      </div>
    </div>
  );
};

export const Preferences = ({ profile, onUpdate }: SectionProps) => {
  const [isEditing, setIsEditing] = React.useState(false);
  const [preferences, setPreferences] = React.useState(profile?.preferences || {
    jobType: [],
    workMode: [],
    expectedSalary: '',
    noticePeriod: '',
    preferredLocations: [],
  });

  const handleSave = async () => {
    await onUpdate({ preferences });
    setIsEditing(false);
  };

  const toggleArrayItem = (key: string, value: string) => {
    const current = preferences[key] || [];
    const updated = current.includes(value)
      ? current.filter((item) => item !== value)
      : [...current, value];
    setPreferences({ ...preferences, [key]: updated });
  };

  return (
    <div className="bg-gradient-to-br from-white to-indigo-50 p-6 rounded-2xl shadow-lg border border-indigo-100 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-indigo-200 to-transparent rounded-full -mr-16 -mt-16 opacity-50"></div>

      <div className="flex justify-between items-center mb-4 relative z-10">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-r from-indigo-500 to-blue-400 p-3 rounded-xl">
            <FaCog className="text-white text-xl" />
          </div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">Preferences</h2>
        </div>
        <button
          onClick={() => setIsEditing(!isEditing)}
          className="bg-gradient-to-r from-indigo-500 to-blue-400 text-white p-2 rounded-full hover:shadow-lg transition-all"
        >
          <FaPencilAlt />
        </button>
      </div>

      {isEditing ? (
        <div className="space-y-4">
          <div>
            <label className="font-semibold block mb-2">Job Type</label>
            <div className="flex flex-wrap gap-2">
              {['Full-time', 'Part-time', 'Contract', 'Internship'].map((type) => (
                <button
                  key={type}
                  onClick={() => toggleArrayItem('jobType', type)}
                  className={`px-3 py-1 rounded-full ${preferences.jobType?.includes(type)
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-200 text-gray-700'
                    }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="font-semibold block mb-2">Work Mode</label>
            <div className="flex flex-wrap gap-2">
              {['Remote', 'Hybrid', 'On-site'].map((mode) => (
                <button
                  key={mode}
                  onClick={() => toggleArrayItem('workMode', mode)}
                  className={`px-3 py-1 rounded-full ${preferences.workMode?.includes(mode)
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-200 text-gray-700'
                    }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="font-semibold block mb-2">Expected Salary</label>
            <input
              type="text"
              value={preferences.expectedSalary || ''}
              onChange={(e) => setPreferences({ ...preferences, expectedSalary: e.target.value })}
              placeholder="e.g., $80,000 - $100,000"
              className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="font-semibold block mb-2">Notice Period</label>
            <input
              type="text"
              value={preferences.noticePeriod || ''}
              onChange={(e) => setPreferences({ ...preferences, noticePeriod: e.target.value })}
              placeholder="e.g., 2 weeks, 1 month"
              className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleSave}
              className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600"
            >
              Save
            </button>
            <button
              onClick={() => {
                setPreferences(profile?.preferences || {});
                setIsEditing(false);
              }}
              className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4 relative z-10">
          <div className="bg-white/70 backdrop-blur-sm p-4 rounded-xl">
            <p className="font-semibold text-gray-700 mb-2">💼 Job Type:</p>
            <p className="text-gray-800">{preferences.jobType?.join(', ') || 'N/A'}</p>
          </div>
          <div className="bg-white/70 backdrop-blur-sm p-4 rounded-xl">
            <p className="font-semibold text-gray-700 mb-2">🏢 Work Mode:</p>
            <p className="text-gray-800">{preferences.workMode?.join(', ') || 'N/A'}</p>
          </div>
          <div className="bg-white/70 backdrop-blur-sm p-4 rounded-xl">
            <p className="font-semibold text-gray-700 mb-2">💰 Expected Salary:</p>
            <p className="text-gray-800">{preferences.expectedSalary || 'N/A'}</p>
          </div>
          <div className="bg-white/70 backdrop-blur-sm p-4 rounded-xl">
            <p className="font-semibold text-gray-700 mb-2">⏰ Notice Period:</p>
            <p className="text-gray-800">{preferences.noticePeriod || 'N/A'}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export const Language = ({ profile, onUpdate }: SectionProps) => {
  const [isEditing, setIsEditing] = React.useState(false);
  const [languages, setLanguages] = React.useState(profile?.languages || []);
  const [newLang, setNewLang] = React.useState({ name: '', proficiency: '' });

  const handleAdd = () => {
    if (newLang.name && newLang.proficiency) {
      setLanguages([...languages, newLang]);
      setNewLang({ name: '', proficiency: '' });
    }
  };

  const handleRemove = (index: number) => {
    setLanguages(languages.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    await onUpdate({ languages });
    setIsEditing(false);
  };

  return (
    <div className="bg-gradient-to-br from-white to-pink-50 p-6 rounded-2xl shadow-lg border border-pink-100 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-pink-200 to-transparent rounded-full -mr-16 -mt-16 opacity-50"></div>

      <div className="flex justify-between items-center mb-4 relative z-10">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-r from-pink-500 to-rose-400 p-3 rounded-xl">
            <FaLanguage className="text-white text-xl" />
          </div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">Languages</h2>
        </div>
        <button
          onClick={() => setIsEditing(!isEditing)}
          className="bg-gradient-to-r from-pink-500 to-rose-400 text-white p-2 rounded-full hover:shadow-lg transition-all"
        >
          <FaPencilAlt />
        </button>
      </div>

      {isEditing ? (
        <div className="space-y-4">
          {languages.map((lang, index) => (
            <div key={index} className="flex justify-between items-center border p-3 rounded-lg">
              <div>
                <p className="font-semibold">{lang.name}</p>
                <p className="text-sm text-gray-600">{lang.proficiency}</p>
              </div>
              <button
                onClick={() => handleRemove(index)}
                className="text-red-500 hover:text-red-700"
              >
                Remove
              </button>
            </div>
          ))}

          <div className="border-2 border-dashed p-4 rounded-lg space-y-3">
            <input
              type="text"
              placeholder="Language (e.g., English)"
              value={newLang.name}
              onChange={(e) => setNewLang({ ...newLang, name: e.target.value })}
              className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
            <select
              value={newLang.proficiency}
              onChange={(e) => setNewLang({ ...newLang, proficiency: e.target.value })}
              className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              <option value="">Select Proficiency</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
              <option value="Native">Native</option>
            </select>
            <button
              onClick={handleAdd}
              className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
            >
              Add Language
            </button>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleSave}
              className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600"
            >
              Save
            </button>
            <button
              onClick={() => {
                setLanguages(profile?.languages || []);
                setIsEditing(false);
              }}
              className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3 relative z-10">
          {profile?.languages && profile.languages.length > 0 ? (
            profile.languages.map((lang, index) => (
              <div key={index} className="bg-white/70 backdrop-blur-sm p-4 rounded-xl flex justify-between items-center hover:shadow-md transition-shadow">
                <p className="font-bold text-gray-800">🌐 {lang.name}</p>
                <span className="bg-gradient-to-r from-pink-100 to-rose-100 text-pink-800 px-3 py-1 rounded-full text-sm font-medium">
                  {lang.proficiency}
                </span>
              </div>
            ))
          ) : (
            <p className="text-gray-500 bg-white/50 p-4 rounded-lg">🌍 Click the edit button to add languages</p>
          )}
        </div>
      )}
    </div>
  );
};
