import React from 'react';
import { useOutletContext, Link } from 'react-router-dom';

const ExamOverviewHero = () => {
  const { workspace } = useOutletContext();

  // Dummy data for now
  const readinessScore = workspace.readinessScore || 0;
  const daysLeft = workspace.examDate ? Math.ceil((new Date(workspace.examDate) - new Date()) / (1000 * 60 * 60 * 24)) : 14;

  return (
    <div className="p-8 space-y-8">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-8 text-white shadow-lg flex flex-col md:flex-row items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">{workspace.title}</h1>
          <p className="text-indigo-100 mb-4">{workspace.courseCode} • {workspace.examType}</p>
          <div className="flex space-x-4">
            <Link to="materials" className="bg-white text-indigo-600 px-4 py-2 rounded-lg font-semibold hover:bg-indigo-50 transition">
              Upload Materials
            </Link>
            <Link to="study-plan" className="bg-indigo-700 bg-opacity-50 text-white px-4 py-2 rounded-lg font-semibold hover:bg-opacity-70 transition">
              View Study Plan
            </Link>
          </div>
        </div>
        <div className="mt-6 md:mt-0 flex flex-col items-center">
          <div className="w-32 h-32 rounded-full border-8 border-indigo-300 flex items-center justify-center bg-white text-indigo-600">
            <span className="text-4xl font-extrabold">{readinessScore}%</span>
          </div>
          <span className="mt-3 font-medium text-indigo-100">Readiness Score</span>
        </div>
      </div>

      {/* Grid Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Exam Countdown */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-bold mb-1">Exam Countdown</h3>
          <p className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400 mb-2">{daysLeft} Days Left</p>
          <p className="text-sm opacity-70">Keep pushing! You're on track.</p>
        </div>

        {/* Today's Focus */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-bold mb-4">Today's Focus</h3>
          <ul className="space-y-3">
            <li className="flex items-start">
              <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded mr-3 mt-0.5">Summary</span>
              <span className="text-sm">Review Data Structures Chapter 1</span>
            </li>
            <li className="flex items-start">
              <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded mr-3 mt-0.5">Quiz</span>
              <span className="text-sm">Take 10-question drill on Arrays</span>
            </li>
          </ul>
        </div>

        {/* Weak Topics */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-bold mb-4 flex justify-between">
            <span>Weak Topics</span>
            <span className="text-sm text-indigo-500 cursor-pointer">Practice All</span>
          </h3>
          {workspace.topicMasteries?.length > 0 ? (
            <ul className="space-y-2 text-sm">
              {workspace.topicMasteries.map(tm => (
                <li key={tm.id} className="flex justify-between items-center bg-gray-50 dark:bg-gray-700 p-2 rounded">
                  <span className="truncate w-3/4">{tm.topic?.name}</span>
                  <span className="text-red-500 font-bold">{tm.masteryScore}%</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm opacity-70">Upload materials to detect weak topics.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExamOverviewHero;
