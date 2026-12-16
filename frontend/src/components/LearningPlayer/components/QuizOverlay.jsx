import React from 'react';
import { X, CheckCircle2 } from 'lucide-react';

export default function QuizOverlay({
    selectedQuiz,
    setSelectedQuiz,
    quizSelectedAnswer,
    setQuizSelectedAnswer,
    quizFeedback,
    setQuizFeedback,
    handleQuizAnswerSubmit,
    isDarkMode
}) {
    if (!selectedQuiz) return null;

    return (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-end justify-center animate-fade-in text-[11px] backdrop-blur-sm">
            <div className="absolute inset-0" onClick={() => setSelectedQuiz(null)}></div>
            <div className={`w-full max-h-[85vh] p-6 rounded-t-[2.25rem] shadow-2xl flex flex-col gap-4 relative z-10 border-t transition-all duration-300 md:max-w-md md:rounded-3xl md:mb-6 md:border animate-slide-up ${
                isDarkMode ? 'bg-[#150d2c] text-white border-[#271c46]' : 'bg-white text-zinc-900 border-zinc-200'
            }`}>
                <div className="w-12 h-1 bg-zinc-400/20 dark:bg-zinc-700/40 rounded-full mx-auto shrink-0"></div>

                <div className={`flex justify-between items-center border-b pb-2 ${isDarkMode ? 'border-zinc-800' : 'border-zinc-200'}`}>
                    <span className={`text-[10px] font-black uppercase tracking-wider ${isDarkMode ? 'text-purple-400' : 'text-purple-600'}`}>Lesson Knowledge Check</span>
                    <button onClick={() => setSelectedQuiz(null)} className={`transition-colors p-1 rounded-full hover:bg-zinc-500/10 ${isDarkMode ? 'text-zinc-400 hover:text-white' : 'text-zinc-500 hover:text-zinc-900'}`}>
                        <X size={16} />
                    </button>
                </div>

                <p className="font-black leading-relaxed text-sm">{selectedQuiz.question}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                    {selectedQuiz.options.map((option, index) => (
                        <button
                            key={index}
                            onClick={() => {
                                setQuizSelectedAnswer(option);
                                setQuizFeedback(null);
                            }}
                            className={`p-4 rounded-xl text-left text-[11px] transition-all font-semibold border-2 ${
                                quizSelectedAnswer === option 
                                    ? 'bg-purple-600/10 text-purple-600 dark:text-purple-300 border-purple-500 shadow-[0_0_15px_rgba(147,51,234,0.15)]' 
                                    : (isDarkMode ? 'bg-[#1a1133] text-zinc-300 border-[#271c46] hover:border-purple-500/50' : 'bg-white text-zinc-700 border-zinc-200 hover:border-purple-300')
                            }`}
                        >
                            {option}
                        </button>
                    ))}
                </div>

                <div className={`flex justify-between items-center mt-4 pt-4 border-t ${isDarkMode ? 'border-zinc-800' : 'border-zinc-200'}`}>
                    <div>
                        {quizFeedback === 'correct' && <span className="text-emerald-500 font-extrabold text-[10px] flex items-center gap-1"><CheckCircle2 size={12}/> Correct! (+40 XP)</span>}
                        {quizFeedback === 'incorrect' && <span className="text-red-500 font-extrabold text-[10px] flex items-center gap-1"><X size={12}/> Incorrect!</span>}
                    </div>
                    <button
                        onClick={handleQuizAnswerSubmit}
                        className="bg-purple-600 hover:bg-purple-500 text-white font-black text-[10px] uppercase tracking-widest px-6 py-3 rounded-xl transition-all shadow-lg hover:shadow-purple-500/25 active:scale-95"
                    >
                        Submit Answer
                    </button>
                </div>
            </div>
        </div>
    );
}
