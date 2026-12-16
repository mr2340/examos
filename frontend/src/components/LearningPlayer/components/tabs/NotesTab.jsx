import React from 'react';
import { getLessonNotes } from '../../utils/lessonCompiler';

export default function NotesTab({ activeLesson, isDarkMode }) {
    if (!activeLesson) {
        return (
            <div className={`text-center py-10 ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
                <p>Select a lesson to view its notes.</p>
            </div>
        );
    }

    const notes = getLessonNotes(activeLesson);

    return (
        <div className="flex flex-col gap-6 animate-fade-in text-sm leading-relaxed">
            <div className={`p-6 rounded-2xl border ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'}`}>
                <h4 className={`text-sm font-bold uppercase tracking-wider mb-4 flex items-center gap-2 ${isDarkMode ? 'text-purple-400' : 'text-purple-600'}`}>
                    📝 Lecture Concept Notes
                </h4>
                <p className={isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}>{notes.content}</p>
            </div>

            {notes.steps && notes.steps.length > 0 && (
                <div className={`p-6 rounded-2xl border ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'} flex flex-col gap-3`}>
                    <h4 className={`text-sm font-bold uppercase tracking-wider flex items-center gap-2 ${isDarkMode ? 'text-purple-400' : 'text-purple-600'}`}>
                        💡 Key Implementation Steps
                    </h4>
                    <ol className="list-decimal list-inside flex flex-col gap-3 mt-1 font-semibold pl-2">
                        {notes.steps.map((step, idx) => (
                            <li key={idx} className={isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}>
                                <span className="ml-2">{step}</span>
                            </li>
                        ))}
                    </ol>
                </div>
            )}

            {notes.code && (
                <div className="flex flex-col gap-3 mt-2">
                    <span className={`text-xs uppercase font-bold tracking-wider ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                        💻 Code Snippet Cheat Sheet
                    </span>
                    <div className="rounded-2xl overflow-hidden border border-zinc-800 bg-[#0c071d] p-6 font-mono text-sm text-purple-300 leading-relaxed whitespace-pre overflow-x-auto shadow-inner">
                        {notes.code}
                    </div>
                </div>
            )}
        </div>
    );
}
