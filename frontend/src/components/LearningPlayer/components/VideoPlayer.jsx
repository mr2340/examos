import React from 'react';
import { PlayCircle } from 'lucide-react';

export default function VideoPlayer({ selectedCourse, activeLesson }) {
    return (
        <div className="w-full aspect-video bg-black relative flex items-center justify-center shrink-0">
            {activeLesson ? (
                activeLesson.videoUrl ? (
                    <iframe
                        src={activeLesson.videoUrl.replace("watch?v=", "embed/")}
                        title={activeLesson.title}
                        className="w-full h-full absolute inset-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                    ></iframe>
                ) : (
                    <div className="text-zinc-500 flex flex-col items-center gap-3">
                        <PlayCircle size={48} className="opacity-20" />
                        <span className="text-sm font-bold tracking-wider uppercase">Video Currently Unavailable</span>
                    </div>
                )
            ) : (
                <div className="text-zinc-500 flex flex-col items-center gap-4 text-center max-w-sm px-6">
                    <div className="w-16 h-16 rounded-full bg-zinc-900 flex items-center justify-center mb-2">
                        <PlayCircle size={32} className="text-zinc-700" />
                    </div>
                    <h3 className="text-zinc-400 font-bold tracking-wide uppercase text-sm">Welcome to {selectedCourse.title}</h3>
                    <p className="text-xs text-zinc-600 leading-relaxed font-medium">Select a lesson from the curriculum sidebar to begin your learning journey.</p>
                </div>
            )}
        </div>
    );
}
