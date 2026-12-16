import React from 'react';

export default function TabNavigation({ viewerTab, setViewerTab, isDarkMode }) {
    return (
        <div className={`mt-6 md:mt-8 flex border-b text-sm font-bold tracking-wide overflow-x-auto whitespace-nowrap scrollbar-hide ${isDarkMode ? 'border-zinc-800' : 'border-zinc-200'}`}>
            <button
                type="button"
                onClick={() => setViewerTab('overview')}
                className={`pb-3 px-4 transition-all relative ${
                    viewerTab === 'overview' 
                        ? (isDarkMode ? 'text-purple-400' : 'text-purple-700') 
                        : (isDarkMode ? 'text-zinc-500 hover:text-zinc-300' : 'text-zinc-500 hover:text-zinc-800')
                }`}
            >
                Overview
                {viewerTab === 'overview' && (
                    <span className="absolute bottom-0 left-0 w-full h-0.5 bg-purple-600 rounded-t-full"></span>
                )}
            </button>
            <button
                type="button"
                onClick={() => setViewerTab('notes')}
                className={`pb-3 px-4 transition-all relative ${
                    viewerTab === 'notes' 
                        ? (isDarkMode ? 'text-purple-400' : 'text-purple-700') 
                        : (isDarkMode ? 'text-zinc-500 hover:text-zinc-300' : 'text-zinc-500 hover:text-zinc-800')
                }`}
            >
                Lesson Notes
                {viewerTab === 'notes' && (
                    <span className="absolute bottom-0 left-0 w-full h-0.5 bg-purple-600 rounded-t-full"></span>
                )}
            </button>
            <button
                type="button"
                onClick={() => setViewerTab('flashcards')}
                className={`pb-3 px-4 transition-all relative ${
                    viewerTab === 'flashcards' 
                        ? (isDarkMode ? 'text-purple-400' : 'text-purple-700') 
                        : (isDarkMode ? 'text-zinc-500 hover:text-zinc-300' : 'text-zinc-500 hover:text-zinc-800')
                }`}
            >
                Flashcards
                {viewerTab === 'flashcards' && (
                    <span className="absolute bottom-0 left-0 w-full h-0.5 bg-purple-600 rounded-t-full"></span>
                )}
            </button>
            <button
                type="button"
                onClick={() => setViewerTab('ask-ai')}
                className={`pb-3 px-4 transition-all relative flex items-center gap-1.5 ${
                    viewerTab === 'ask-ai' 
                        ? (isDarkMode ? 'text-purple-400' : 'text-purple-700') 
                        : (isDarkMode ? 'text-zinc-500 hover:text-zinc-300' : 'text-zinc-500 hover:text-zinc-800')
                }`}
            >
                Ask AI <span className="bg-purple-600 text-white text-[8px] px-1.5 py-0.5 rounded-full font-black animate-pulse shadow-[0_0_8px_rgba(147,51,234,0.4)]">NEW</span>
                {viewerTab === 'ask-ai' && (
                    <span className="absolute bottom-0 left-0 w-full h-0.5 bg-purple-600 rounded-t-full"></span>
                )}
            </button>
        </div>
    );
}
