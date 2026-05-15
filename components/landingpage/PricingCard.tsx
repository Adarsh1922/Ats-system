import React from 'react';
import { FaCheck } from 'react-icons/fa';

interface PricingCardProps {
  title?: string;
  price?: string;
  features?: string[];
  popular?: boolean;
  ctaText?: string;
  onClick?: () => void;
}

const PricingCard = ({
  title = "Starter Plan",
  price = "$29",
  features = [], 
  popular = false,
  ctaText = "Get Started",
  onClick = () => {}
}: PricingCardProps) => {
  return (
    <div className={`
      relative rounded-3xl overflow-hidden transition-all duration-300
      ${popular 
        ? 'border-2 border-cyan-400 scale-105 shadow-2xl hover:shadow-cyan-500/50' 
        : 'border-2 border-gray-200 hover:border-cyan-300 shadow-xl hover:shadow-2xl'
      }
      hover:scale-105 transform
    `}>
      {/* Popular badge */}
      {popular && (
        <div className="absolute top-0 right-0 left-0">
          <div className="bg-gradient-to-r from-blue-600 via-cyan-500 to-cyan-400 text-white text-sm font-bold px-4 py-2 text-center shadow-lg">
            ⭐ MOST POPULAR
          </div>
        </div>
      )}
      
      {/* Card header */}
      <div className={`${popular ? 'pt-12 pb-8' : 'pt-8 pb-8'} px-8 bg-gradient-to-br from-blue-600 via-blue-500 to-cyan-500 text-white relative overflow-hidden`}>
        {/* Background decoration */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full -mr-16 -mt-16"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white opacity-10 rounded-full -ml-12 -mb-12"></div>
        
        <div className="relative z-10">
          <h3 className="text-2xl font-bold mb-2">{title}</h3>
          <div className="flex items-baseline mb-1">
            <span className="text-5xl font-extrabold">{price}</span>
            {price !== 'Custom' && <span className="ml-2 text-lg opacity-90">/month</span>}
          </div>
          {price === 'Custom' && (
            <p className="text-sm opacity-90">Contact us for pricing</p>
          )}
        </div>
      </div>
      
      {/* Card body */}
      <div className="p-8 bg-white">
        <ul className="space-y-4 mb-8">
          {features && features.length > 0 ? (
            features.map((feature, index) => (
              <li key={index} className="flex items-start group">
                <span className={`mr-3 mt-0.5 p-1.5 rounded-full flex-shrink-0 transition-all ${
                  popular 
                    ? 'bg-gradient-to-r from-blue-500 to-cyan-400 text-white group-hover:scale-110' 
                    : 'bg-blue-100 text-blue-600 group-hover:bg-blue-200'
                }`}>
                  <FaCheck className="h-3 w-3" />
                </span>
                <span className="text-gray-700 group-hover:text-gray-900 transition-colors">{feature}</span>
              </li>
            ))
          ) : (
            <li className="text-gray-500 text-center py-4">No features available</li>
          )}
        </ul>
        
        {/* CTA Button */}
        <button 
          onClick={onClick}
          className={`
            w-full py-4 px-6 rounded-xl font-bold text-lg transition-all transform hover:scale-105 shadow-lg
            ${popular 
              ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white hover:shadow-2xl hover:from-blue-700 hover:to-cyan-600' 
              : 'bg-white text-blue-600 border-2 border-blue-500 hover:bg-blue-50 hover:border-blue-600'}
          `}
        >
          {ctaText}
        </button>
      </div>
    </div>
  );
};

export default PricingCard;