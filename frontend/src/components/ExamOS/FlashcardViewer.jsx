import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useOutletContext } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const FlashcardViewer = ({ deck, onClose }) => {
  const { workspace } = useOutletContext() || {};
  const { token } = useAuth();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [isVoiceTutorEnabled, setIsVoiceTutorEnabled] = useState(false);

  // Filter flashcards for due ones if we want true SRS experience, 
  // but for simplicity, we'll let users review all cards in the deck,
  // while tracking their SRS scores in the backend.
  const flashcards = deck?.flashcards || [
    { front: "What is React?", back: "A JavaScript library for building user interfaces.", difficulty: "easy" },
    { front: "What is JSX?", back: "A syntax extension for JavaScript used with React.", difficulty: "medium" }
  ];

  const currentCard = flashcards[currentIndex];

  useEffect(() => {
    if (isVoiceTutorEnabled && currentCard && !isFlipped) {
      speak(currentCard.front);
    }
  }, [currentIndex, isVoiceTutorEnabled]);

  const speak = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel(); // Stop current speech
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9; // Slightly slower for learning
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
    if (isVoiceTutorEnabled && !isFlipped && currentCard) {
      speak(currentCard.back);
    }
  };

  const handleNext = async (rating) => {
    setIsFlipped(false);
    
    // Call the SRS API
    if (currentCard.id && workspace?.id) {
      const isCorrect = rating === 'easy' || rating === 'good';
      try {
        await fetch(`/api/examos/workspaces/${workspace.id}/flashcards/${currentCard.id}/review`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ isCorrect })
        });
      } catch (err) {
        console.error("Failed to sync SRS review", err);
      }
    }

    if (currentIndex < flashcards.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setCompleted(true);
      window.speechSynthesis.cancel();
    }
  };

  const toggleVoiceTutor = () => {
    setIsVoiceTutorEnabled(!isVoiceTutorEnabled);
    if (!isVoiceTutorEnabled) {
      speak(currentCard.front);
    } else {
      window.speechSynthesis.cancel();
    }
  };

  if (completed) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-[#0a0a0a] rounded-2xl border border-zinc-800 text-center shadow-2xl">
        <h2 className="text-3xl font-black text-white mb-4">Deck Completed! 🎉</h2>
        <p className="text-zinc-400 mb-8 font-medium">Great job reviewing {flashcards.length} flashcards.</p>
        <button 
          onClick={onClose}
          className="px-8 py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl transition-colors shadow-lg shadow-purple-500/20 uppercase tracking-widest text-sm"
        >
          Return to Practice Hub
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-white">{deck?.title || "Flashcard Review"}</h2>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={toggleVoiceTutor}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${isVoiceTutorEnabled ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' : 'bg-[#1a1a1a] text-zinc-400 border border-zinc-700 hover:text-white'}`}
          >
            {isVoiceTutorEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            {isVoiceTutorEnabled ? 'Voice Tutor ON' : 'Voice Tutor OFF'}
          </button>
          <span className="text-zinc-400 text-sm font-bold bg-[#1a1a1a] px-3 py-1 rounded-full">{currentIndex + 1} / {flashcards.length}</span>
        </div>
      </div>

      {/* Flashcard */}
      <div 
        className="relative w-full aspect-video cursor-pointer"
        style={{ perspective: '1000px' }}
        onClick={handleFlip}
      >
        <AnimatePresence mode="wait">
          <motion.div 
            key={currentIndex}
            initial={{ opacity: 0, x: 100, rotateY: 0 }}
            animate={{ opacity: 1, x: 0, rotateY: isFlipped ? 180 : 0 }}
            exit={{ opacity: 0, x: -100 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            className="w-full h-full relative"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* Front */}
            <div 
              className="absolute inset-0 bg-[#0a0a0a] backdrop-blur-sm border border-zinc-700/50 rounded-3xl flex items-center justify-center p-8 shadow-2xl"
              style={{ backfaceVisibility: 'hidden' }}
            >
              <h3 className="text-3xl text-center font-semibold text-white leading-tight">{currentCard?.front}</h3>
              <div className="absolute bottom-6 text-xs text-zinc-500 uppercase tracking-widest font-bold">Click to flip</div>
            </div>

            {/* Back */}
            <div 
              className="absolute inset-0 bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] border border-purple-500/30 rounded-3xl flex items-center justify-center p-10 shadow-2xl"
              style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
            >
              <p className="text-2xl text-center text-purple-50 leading-relaxed font-medium">{currentCard?.back}</p>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Controls */}
      <div className="mt-10 flex flex-col items-center">
        {!isFlipped ? (
          <button 
            onClick={handleFlip}
            className="px-10 py-4 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-2xl border border-purple-500/50 transition-all shadow-xl shadow-purple-500/20 uppercase tracking-widest text-sm"
          >
            Show Answer
          </button>
        ) : (
          <div className="flex gap-4 w-full">
            <button 
              onClick={() => handleNext('hard')}
              className="flex-1 py-4 bg-red-900/30 hover:bg-red-900/50 text-red-400 font-bold rounded-2xl border border-red-800/50 transition-colors uppercase tracking-widest text-sm"
            >
              Needs Work
            </button>
            <button 
              onClick={() => handleNext('good')}
              className="flex-1 py-4 bg-green-900/30 hover:bg-green-900/50 text-green-400 font-bold rounded-2xl border border-green-800/50 transition-colors uppercase tracking-widest text-sm"
            >
              Got it
            </button>
          </div>
        )}
      </div>

    </div>
  );
};

export default FlashcardViewer;
