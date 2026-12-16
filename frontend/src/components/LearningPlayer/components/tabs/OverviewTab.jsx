import React from 'react';

export default function OverviewTab({ selectedCourse, isDarkMode }) {
    return (
        <div className="flex flex-col gap-4 animate-fade-in">
            <h2 className="text-lg font-bold mb-2">About this Course</h2>
            <div className={`p-6 rounded-2xl border ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-[#F8FAFC] border-zinc-100 shadow-sm'} leading-relaxed text-sm ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>
                <p>This course is designed to take your skills to the next level. Master the core concepts and modern architectural patterns that top-tier engineers use in production environments.</p>
                <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-6">
                    <div>
                        <span className={`block text-xs uppercase font-bold tracking-wider mb-1 ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>Total Lessons</span>
                        <span className="font-bold text-base">{selectedCourse.lessons?.length || 0}</span>
                    </div>
                    <div>
                        <span className={`block text-xs uppercase font-bold tracking-wider mb-1 ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>Skill Level</span>
                        <span className="font-bold text-base">{selectedCourse.category || 'All Levels'}</span>
                    </div>
                    <div>
                        <span className={`block text-xs uppercase font-bold tracking-wider mb-1 ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>Instructor</span>
                        <span className="font-bold text-base">{selectedCourse.instructor || 'GHD Mentor'}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
