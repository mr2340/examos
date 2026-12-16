import React from 'react';
import { useOutletContext } from 'react-router-dom';

const StudyPlanPreview = () => {
  const { workspace } = useOutletContext();
  
  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Study Plan</h2>
        <span className="px-3 py-1 bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-300 text-sm rounded-full font-medium">
          Mode: {workspace.studyMode}
        </span>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl p-8 border border-gray-100 dark:border-gray-700 shadow-sm text-center">
        <h3 className="text-xl font-bold mb-2">Plan Generation Engine</h3>
        <p className="text-gray-500 mb-6">Upload your materials to allow AI to generate a day-by-day revision plan.</p>
        <button className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition">
          Generate Smart Plan
        </button>
      </div>
    </div>
  );
};

export default StudyPlanPreview;
