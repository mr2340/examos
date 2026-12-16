import React from 'react';

export default function FlashcardsTab({ activeLesson, isDarkMode }) {
    return (
        <div className="flex flex-col gap-4 animate-fade-in">
            <div className={`flex flex-col items-center justify-center p-12 text-center border-2 border-dashed rounded-3xl ${isDarkMode ? 'border-zinc-800' : 'border-zinc-200'} min-h-[300px]`}>
                <div className={`text-4xl mb-4 opacity-50`}>🗂️</div>
                <h3 className={`text-sm font-bold uppercase tracking-widest ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'} mb-2`}>Smart Flashcards</h3>
                <p className={`text-xs ${isDarkMode ? 'text-zinc-600' : 'text-zinc-500'}`}>Interactive spaced-repetition cards are generating for {activeLesson?.title || 'this course'}...</p>
            </div>
        </div>
    );
}
