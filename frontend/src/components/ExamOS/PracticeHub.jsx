import React from 'react';
import { useOutletContext } from 'react-router-dom';

const PracticeHub = () => {
  const { workspace } = useOutletContext();

  const practiceCards = [
    { title: 'Topic Summaries', desc: 'Review AI-generated summaries and quick notes.', icon: '📄' },
    { title: 'Flashcards', desc: 'Test your memory with active recall flashcards.', icon: '📇' },
    { title: 'Quiz Drills', desc: 'Answer MCQs and short-answer questions.', icon: '🎯' },
    { title: 'Explain With AI', desc: 'Ask the tutor to explain difficult concepts.', icon: '🤖' }
  ];

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <h2 className="text-2xl font-bold mb-2">Practice Hub</h2>
      <p className="text-gray-500 mb-8">Actively engage with your materials to improve retention.</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {practiceCards.map((card, idx) => (
          <div key={idx} className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition cursor-pointer flex items-start space-x-4">
            <div className="text-4xl">{card.icon}</div>
            <div>
              <h3 className="text-lg font-bold mb-1">{card.title}</h3>
              <p className="text-sm text-gray-500">{card.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PracticeHub;
