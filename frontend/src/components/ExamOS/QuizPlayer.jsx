import React, { useState } from 'react';

const QuizPlayer = ({ quiz, onClose }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);

  // Fallback mock data
  const questions = quiz?.questions || [
    {
      prompt: "What is the primary function of the mitochondria?",
      optionsJson: JSON.stringify(["Energy production", "Protein synthesis", "DNA storage", "Waste removal"]),
      correctAnswer: "Energy production",
      explanation: "Mitochondria generate most of the cell's supply of adenosine triphosphate (ATP), used as a source of chemical energy."
    },
    {
      prompt: "Which element has the chemical symbol 'O'?",
      optionsJson: JSON.stringify(["Osmium", "Oxygen", "Gold", "Silver"]),
      correctAnswer: "Oxygen",
      explanation: "Oxygen is a chemical element with the symbol O and atomic number 8."
    }
  ];

  const currentQuestion = questions[currentIndex];
  const options = JSON.parse(currentQuestion?.optionsJson || '[]');

  const handleSelect = (option) => {
    if (isSubmitted) return;
    setSelectedOption(option);
  };

  const handleSubmit = () => {
    if (!selectedOption) return;
    
    setIsSubmitted(true);
    if (selectedOption === currentQuestion.correctAnswer) {
      setScore(score + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setSelectedOption(null);
      setIsSubmitted(false);
    } else {
      // In a real app, send score to backend
      setCompleted(true);
    }
  };

  if (completed) {
    const percentage = Math.round((score / questions.length) * 100);
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-gray-900 rounded-xl border border-gray-800 text-center">
        <h2 className="text-3xl font-bold text-white mb-2">Quiz Completed!</h2>
        <div className="text-6xl font-black text-blue-500 my-6">{percentage}%</div>
        <p className="text-gray-400 mb-8">You scored {score} out of {questions.length}.</p>
        <button 
          onClick={onClose}
          className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
        >
          Return to Practice Hub
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col bg-gray-900 p-8 rounded-2xl border border-gray-800">
      
      {/* Header Progress */}
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-xl font-bold text-white">{quiz?.title || "Mini Quiz"}</h2>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-400 font-medium">Question {currentIndex + 1} of {questions.length}</span>
          <div className="w-32 h-2 bg-gray-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-blue-600 transition-all duration-300" 
              style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Question */}
      <div className="mb-8">
        <h3 className="text-2xl font-medium text-white leading-relaxed">{currentQuestion?.prompt}</h3>
      </div>

      {/* Options */}
      <div className="flex flex-col gap-3 mb-8">
        {options.map((opt, idx) => {
          let stateClass = "bg-gray-800 border-gray-700 text-gray-200 hover:bg-gray-750";
          
          if (isSubmitted) {
            if (opt === currentQuestion.correctAnswer) {
              stateClass = "bg-green-900/30 border-green-500/50 text-green-400";
            } else if (opt === selectedOption) {
              stateClass = "bg-red-900/30 border-red-500/50 text-red-400";
            } else {
              stateClass = "bg-gray-800/50 border-gray-800 text-gray-500 opacity-50";
            }
          } else if (opt === selectedOption) {
            stateClass = "bg-blue-900/40 border-blue-500 text-blue-100 ring-2 ring-blue-500/20";
          }

          return (
            <button
              key={idx}
              onClick={() => handleSelect(opt)}
              disabled={isSubmitted}
              className={`w-full text-left p-4 rounded-xl border transition-all duration-200 flex items-center justify-between ${stateClass}`}
            >
              <span className="font-medium">{opt}</span>
              {isSubmitted && opt === currentQuestion.correctAnswer && (
                <svg className="w-6 h-6 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              )}
              {isSubmitted && opt === selectedOption && opt !== currentQuestion.correctAnswer && (
                <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
            </button>
          );
        })}
      </div>

      {/* Explanation */}
      {isSubmitted && currentQuestion.explanation && (
        <div className="mb-8 p-4 bg-gray-800/50 border border-gray-700 rounded-lg">
          <p className="text-sm font-semibold text-gray-300 mb-1">Explanation:</p>
          <p className="text-gray-400 text-sm">{currentQuestion.explanation}</p>
        </div>
      )}

      {/* Action Footer */}
      <div className="flex justify-end pt-6 border-t border-gray-800">
        {!isSubmitted ? (
          <button 
            onClick={handleSubmit}
            disabled={!selectedOption}
            className={`px-8 py-3 rounded-lg font-medium transition-all ${
              selectedOption 
                ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-900/20' 
                : 'bg-gray-800 text-gray-500 cursor-not-allowed'
            }`}
          >
            Submit Answer
          </button>
        ) : (
          <button 
            onClick={handleNext}
            className="px-8 py-3 bg-white text-black hover:bg-gray-100 rounded-lg font-medium transition-all"
          >
            {currentIndex < questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
          </button>
        )}
      </div>
    </div>
  );
};

export default QuizPlayer;
