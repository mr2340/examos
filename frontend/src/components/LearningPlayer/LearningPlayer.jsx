import React, { useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import axios from 'axios';
import CertificateView from '../../components/CertificateView';

// Modular Components
import VideoPlayer from './components/VideoPlayer';
import CurriculumSidebar from './components/CurriculumSidebar';
import QuizOverlay from './components/QuizOverlay';
import TabNavigation from './components/tabs/TabNavigation';
import OverviewTab from './components/tabs/OverviewTab';
import NotesTab from './components/tabs/NotesTab';
import FlashcardsTab from './components/tabs/FlashcardsTab';
import AiTutorTab from './components/tabs/AiTutorTab';

export default function LearningPlayer({
    selectedCourse,
    setSelectedCourse,
    activeLesson,
    setActiveLesson,
    selectedQuiz,
    setSelectedQuiz,
    isDarkMode,
    handleToggleLesson,
    handleOpenQuiz,
    quizSelectedAnswer,
    setQuizSelectedAnswer,
    quizFeedback,
    setQuizFeedback,
    handleQuizAnswerSubmit
}) {
    const [viewerTab, setViewerTab] = useState('overview');
    const [showCertificate, setShowCertificate] = useState(false);
    
    // AI Chat State
    const [chatHistory, setChatHistory] = useState([
        { role: 'assistant', content: 'Hello! I am your AI Tutor. How can I help you with this course?' }
    ]);
    const [chatInput, setChatInput] = useState('');
    const [isChatLoading, setIsChatLoading] = useState(false);

    const handleSendChatMessage = async (e) => {
        e.preventDefault();
        if (!chatInput.trim()) return;

        const newUserMsg = { role: 'user', content: chatInput };
        setChatHistory(prev => [...prev, newUserMsg]);
        setChatInput('');
        setIsChatLoading(true);

        try {
            const context = activeLesson ? activeLesson.title : selectedCourse.title;
            const token = localStorage.getItem('ghd_token');
            const res = await axios.post(
                '/api/ai/tutor-chat',
                {
                    message: newUserMsg.content,
                    context,
                    history: chatHistory
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (res.data && res.data.data && res.data.data.response) {
                setChatHistory(prev => [...prev, { role: 'assistant', content: res.data.data.response }]);
            } else {
                setChatHistory(prev => [...prev, { role: 'assistant', content: 'Oops! The AI response was malformed.' }]);
            }
        } catch (err) {
            console.error('[AI Chat] Error:', err);
            setChatHistory(prev => [...prev, { role: 'assistant', content: 'Sorry, there was an error communicating with the AI Tutor. Please try again later.' }]);
        } finally {
            setIsChatLoading(false);
        }
    };

    if (!selectedCourse) return null;

    return (
        <div className="flex flex-col lg:flex-row gap-6 animate-fade-in w-full text-sm bg-transparent">
            {/* Left Column: Video Player & Tabs */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Fixed/Sticky Player Shell */}
                <div className={`w-full flex flex-col rounded-xl border overflow-hidden shadow-sm ${
                    isDarkMode ? 'bg-[#0a0a0a] border-zinc-800' : 'bg-white border-zinc-200'
                } transition-all`}>
                    
                    {/* Top navigation bar */}
                    <div className="flex items-center gap-4 px-4 py-3 md:px-6 md:py-4">
                        <button
                            onClick={() => {
                                setSelectedCourse(null);
                                setActiveLesson(null);
                                setSelectedQuiz(null);
                            }}
                            className={`p-2 rounded-full transition-all flex items-center justify-center shrink-0 ${
                                isDarkMode ? 'text-zinc-400 hover:bg-zinc-800 hover:text-white' : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                            }`}
                        >
                            <ChevronLeft size={20} />
                        </button>
                        <div className="min-w-0">
                            <span className={`text-[10px] md:text-xs uppercase tracking-widest font-bold block ${isDarkMode ? 'text-purple-400' : 'text-purple-600'}`}>Learning Player</span>
                            <h3 className="font-bold text-sm md:text-base truncate capitalize leading-tight">{selectedCourse.title}</h3>
                        </div>
                    </div>

                    {/* Video Player Component */}
                    <VideoPlayer 
                        selectedCourse={selectedCourse} 
                        activeLesson={activeLesson} 
                    />
                </div>

                {/* Tabs Area */}
                <TabNavigation 
                    viewerTab={viewerTab} 
                    setViewerTab={setViewerTab} 
                    isDarkMode={isDarkMode} 
                />

                {/* Tab Content Rendering */}
                <div className="mt-6 md:mt-8 min-h-[400px]">
                    {viewerTab === 'overview' && (
                        <OverviewTab 
                            selectedCourse={selectedCourse} 
                            isDarkMode={isDarkMode} 
                        />
                    )}

                    {viewerTab === 'notes' && (
                        <NotesTab 
                            activeLesson={activeLesson} 
                            isDarkMode={isDarkMode} 
                        />
                    )}

                    {viewerTab === 'flashcards' && (
                        <FlashcardsTab 
                            activeLesson={activeLesson} 
                            isDarkMode={isDarkMode} 
                        />
                    )}

                    {viewerTab === 'ask-ai' && (
                        <AiTutorTab 
                            chatHistory={chatHistory}
                            chatInput={chatInput}
                            setChatInput={setChatInput}
                            handleSendChatMessage={handleSendChatMessage}
                            isChatLoading={isChatLoading}
                            isDarkMode={isDarkMode}
                        />
                    )}
                </div>
            </div>

            {/* Right Column: Syllabus Sidebar Component */}
            <CurriculumSidebar
                selectedCourse={selectedCourse}
                activeLesson={activeLesson}
                setActiveLesson={setActiveLesson}
                isDarkMode={isDarkMode}
                handleToggleLesson={handleToggleLesson}
                handleOpenQuiz={handleOpenQuiz}
                setShowCertificate={setShowCertificate}
            />

            {/* Active Pop Quiz Overlay Component */}
            <QuizOverlay
                selectedQuiz={selectedQuiz}
                setSelectedQuiz={setSelectedQuiz}
                quizSelectedAnswer={quizSelectedAnswer}
                setQuizSelectedAnswer={setQuizSelectedAnswer}
                quizFeedback={quizFeedback}
                setQuizFeedback={setQuizFeedback}
                handleQuizAnswerSubmit={handleQuizAnswerSubmit}
                isDarkMode={isDarkMode}
            />
            
            {/* Certificate Modal */}
            {showCertificate && (
                <CertificateView 
                    course={selectedCourse} 
                    user={{ name: "Student" }} 
                    onClose={() => setShowCertificate(false)} 
                />
            )}
        </div>
    );
}
