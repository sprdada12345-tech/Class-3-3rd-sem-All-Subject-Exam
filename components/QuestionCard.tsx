import React from 'react';
import { Question } from '../types';
import { CheckCircle, XCircle } from 'lucide-react';

interface QuestionCardProps {
  question: Question;
  questionNumber: number;
  selectedOptionIndex?: number;
  onSelect: (index: number) => void;
  isReviewMode?: boolean;
}

const QuestionCard: React.FC<QuestionCardProps> = ({ 
  question, 
  questionNumber, 
  selectedOptionIndex, 
  onSelect,
  isReviewMode = false
}) => {
  const isCorrect = selectedOptionIndex === question.correctOptionIndex;

  return (
    <div className={`p-6 bg-white rounded-xl shadow-sm border ${isReviewMode ? (isCorrect ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50') : 'border-gray-200'} mb-6`}>
      <div className="flex items-start gap-4 mb-4">
        <span className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-bold text-sm">
          {questionNumber}
        </span>
        <div className="flex-grow">
          <h3 className="text-lg font-medium text-gray-800 bengali-text leading-relaxed">
            {question.questionText}
          </h3>
        </div>
        {isReviewMode && (
          <div>
            {isCorrect ? (
              <CheckCircle className="w-6 h-6 text-green-600" />
            ) : (
              <XCircle className="w-6 h-6 text-red-600" />
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-12">
        {question.options.map((option, idx) => {
          let optionClass = "p-3 rounded-lg border text-left transition-all relative ";
          
          if (isReviewMode) {
             // Review Mode Styling
             if (idx === question.correctOptionIndex) {
               optionClass += "bg-green-200 border-green-500 text-green-900 font-semibold";
             } else if (idx === selectedOptionIndex) {
               optionClass += "bg-red-200 border-red-500 text-red-900";
             } else {
               optionClass += "bg-white border-gray-200 text-gray-500 opacity-70";
             }
          } else {
            // Test Mode Styling
            if (idx === selectedOptionIndex) {
              optionClass += "bg-indigo-100 border-indigo-500 text-indigo-900 shadow-md ring-1 ring-indigo-500";
            } else {
              optionClass += "bg-white border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-indigo-300";
            }
          }

          return (
            <button
              key={idx}
              disabled={isReviewMode}
              onClick={() => onSelect(idx)}
              className={optionClass}
            >
              <div className="flex items-center gap-2">
                 <span className="text-xs font-bold uppercase w-5 h-5 flex items-center justify-center border rounded bg-white bg-opacity-50">
                   {String.fromCharCode(65 + idx)}
                 </span>
                 <span className="bengali-text">{option}</span>
              </div>
            </button>
          );
        })}
      </div>

      {isReviewMode && (
        <div className="mt-4 ml-12 p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-900">
          <p className="font-semibold mb-1">ব্যাখ্যা (Explanation):</p>
          <p className="bengali-text">{question.explanation}</p>
        </div>
      )}
    </div>
  );
};

export default QuestionCard;