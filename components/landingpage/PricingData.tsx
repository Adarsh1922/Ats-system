"use client";
import React from 'react';
import PricingCard from './PricingCard';

const PricingSection = () => {
  // Updated pricing data for interview platform
  const pricingData = [
    {
      title: "Free Trial",
      price: "$0",
      features: [
        "1 practice interview",
        "Basic AI question generation",
        "Resume analysis",
        "Standard proctoring",
        "Email support",
        "Basic performance report"
      ],
      popular: false,
      ctaText: "Start Free Trial"
    },
    {
      title: "Professional",
      price: "$49",
      features: [
        "Unlimited practice interviews",
        "Advanced AI question generation",
        "Resume & GitHub analysis",
        "Full AI proctoring suite",
        "Priority support",
        "Detailed performance analytics",
        "Interview history & tracking",
        "Custom job descriptions",
        "Export reports (PDF)"
      ],
      popular: true,
      ctaText: "Get Professional"
    },
    {
      title: "Enterprise",
      price: "Custom",
      features: [
        "Everything in Professional",
        "Unlimited team members",
        "Custom branding",
        "API access",
        "Dedicated account manager",
        "Custom integrations",
        "Advanced analytics dashboard",
        "Bulk interview scheduling",
        "White-label solution",
        "SLA guarantee"
      ],
      popular: false,
      ctaText: "Contact Sales"
    }
  ];

  return (
    <div className="py-20 bg-gradient-to-b from-white to-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 to-cyan-400 text-transparent bg-clip-text mb-4">
            Choose Your Perfect Plan
          </h2>
          <p className="mt-4 text-xl text-gray-600 max-w-3xl mx-auto">
            Start with our free trial or unlock advanced features with our professional plans. 
            Upgrade, downgrade, or cancel anytime.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-6">
          {pricingData.map((plan, index) => (
            <PricingCard
              key={index}
              title={plan.title}
              price={plan.price}
              features={plan.features}
              popular={plan.popular}
              ctaText={plan.ctaText}
              onClick={() => console.log(`Selected ${plan.title} plan`)}
            />
          ))}
        </div>

        {/* Additional Info */}
        <div className="mt-16 text-center">
          <p className="text-gray-600 mb-6">
            All plans include secure data encryption and GDPR compliance
          </p>
          <div className="flex flex-wrap justify-center gap-8 text-sm text-gray-500">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>No credit card required</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>Cancel anytime</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>24/7 support</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PricingSection;