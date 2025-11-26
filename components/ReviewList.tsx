import React, { useState } from 'react';
import { Question, Subject, UserAnswers } from '../types';
import QuestionCard from './QuestionCard';
import { ArrowLeft } from 'lucide-react';

interface ReviewListProps {
  questions: Question[];
  userAnswers: UserAnswers;
  onBack: () => void;
}

const ReviewList: React.FC<ReviewListProps> = ({ questions, userAnswers, onBack }) => {
  const [activeSubject, setActiveSubject] = useState<Subject>(Subject.BENGALI);
  const subjects = Object.values(Subject);
  const filteredQuestions = questions.filter(q => q.subject === activeSubject);

  return (
    <div className="max-w-5xl mx-auto px-4 pb-20 pt-8">
      <div className="flex items-center gap-4 mb-8">
        <button 
          onClick={onBack}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <ArrowLeft className="w-6 h-6 text-gray-700" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Answer Key & Explanations</h1>
          <p className="text-gray-500 text-sm">Review your answers with detailed Bengali logic.</p>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-4 mb-4 scrollbar-hide">
        {subjects.map(s => (
          <button
            key={s}
            onClick={() => setActiveSubject(s)}
            className={`whitespace-nowrap px-4 py-2 rounded-full font-medium text-sm transition-all ${
              activeSubject === s 
              ? 'bg-indigo-600 text-white shadow-md' 
              : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {s.split(' ')[0]}
          </button>
        ))}
      </div>

      <div className="space-y-6">
        {filteredQuestions.map((q, index) => (
          <QuestionCard
            key={q.id}
            question={q}
            questionNumber={index + 1}
            selectedOptionIndex={userAnswers[q.id]}
            onSelect={() => {}} // Read-only
            isReviewMode={true}
          />
        ))}
      </div>
      
      <div className="fixed bottom-6 right-6">
        <button 
           onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
           className="bg-gray-800 text-white p-3 rounded-full shadow-lg hover:bg-gray-900"
        >
          ↑ Top
        </button>
      </div>
    </div>
  );
};

export default ReviewList;