//@ts-ignore
// src/app/components/experience/ExperienceItem.jsx
import { 
  FaPencilAlt, FaTrash, FaCode, FaDatabase, FaChartBar, FaLaptopCode, 
  FaServer, FaMobileAlt, FaPalette, FaSearch, FaRobot, FaNetworkWired,
  FaTools, FaShieldAlt, FaCloudUploadAlt, FaMicrochip, FaBrain
} from 'react-icons/fa';

const iconMap = {
  code: FaCode,
  database: FaDatabase,
  chart: FaChartBar,
  laptop: FaLaptopCode,
  server: FaServer,
  mobile: FaMobileAlt,
  palette: FaPalette,
  search: FaSearch,
  robot: FaRobot,
  network: FaNetworkWired,
  tools: FaTools,
  shield: FaShieldAlt,
  cloud: FaCloudUploadAlt,
  chip: FaMicrochip,
  brain: FaBrain
};

const IconDisplay = ({ iconId, size = 24 }) => {
  const IconComponent = iconMap[iconId] || FaCode;
  return <IconComponent size={size} className="text-yellow-600" />;
};

const ExperienceItem = ({ experience, onEdit, onDelete }) => {
  return (
    <div className="bg-white/70 backdrop-blur-sm border-l-4 border-yellow-500 rounded-xl p-5 hover:shadow-lg transition-all group relative overflow-hidden">
      {/* Edit/Delete Buttons - Positioned absolutely */}
      <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
        <button 
          onClick={onEdit}
          className="bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-600 transition-colors shadow-md"
          aria-label="Edit experience"
        >
          <FaPencilAlt />
        </button>
        <button 
          onClick={onDelete}
          className="bg-red-500 text-white p-2 rounded-lg hover:bg-red-600 transition-colors shadow-md"
          aria-label="Delete experience"
        >
          <FaTrash />
        </button>
      </div>

      <div className="flex gap-4">
        <div className="flex-shrink-0 bg-gradient-to-br from-yellow-100 to-orange-100 p-3 rounded-xl">
          <IconDisplay iconId={experience.positionIcon} size={40} />
        </div>
        
        <div className="flex-1 pr-20">
          <div>
            <h3 className="font-bold text-xl text-gray-800">{experience.company}</h3>
            <p className="text-yellow-600 font-semibold text-lg">{experience.position}</p>
            <p className="text-gray-500 text-sm mt-1 flex items-center gap-1">
              📅 {experience.duration}
            </p>
          </div>
          
          {experience.skillsUsed && experience.skillsUsed.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {experience.skillsUsed.map(skill => (
                <span 
                  key={skill} 
                  className="bg-gradient-to-r from-yellow-100 to-orange-100 text-yellow-800 text-xs px-3 py-1 rounded-full font-medium"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}
          
          <div className="mt-4 bg-white/50 rounded-lg p-3">
            <ul className="space-y-2">
              {experience.description.map((bullet, index) => (
                <li key={index} className="text-gray-700 flex items-start gap-2">
                  <span className="text-yellow-500 mt-1">▸</span>
                  <span className="flex-1">{bullet}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExperienceItem;