import React, { useState, useEffect, useRef } from 'react';
import { Question, Subject, UserAnswers } from '../types';
import QuestionCard from './QuestionCard';
import { Timer, Send, AlertCircle, ChevronLeft, ChevronRight, SkipForward, LayoutGrid } from 'lucide-react';

interface TestViewProps {
  questions: Question[];
  onFinish: (answers: UserAnswers) => void;
  setNumber: number;
}

const TestView: React.FC<TestViewProps> = ({ questions, onFinish, setNumber }) => {
  const STORAGE_KEY = `wbbpe_mock_test_answers_set_${setNumber}`;

  // Initialize answers from localStorage if available
  const [answers, setAnswers] = useState<UserAnswers>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      console.error("Failed to load saved answers", e);
      return {};
    }
  });

  const [activeSubject, setActiveSubject] = useState<Subject>(Subject.BENGALI);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState<number>(60 * 60); // 60 minutes in seconds

  // Ref to hold latest answers for auto-save interval and stale closures
  const answersRef = useRef(answers);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  // Auto-save answers every minute
  useEffect(() => {
    const saveInterval = setInterval(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(answersRef.current));
    }, 60000);

    return () => clearInterval(saveInterval);
  }, [STORAGE_KEY]);

  const subjects = Object.values(Subject);
  
  // Filter questions by active section
  const activeQuestions = questions.filter(q => q.subject === activeSubject);
  const currentQuestion = activeQuestions[currentQuestionIndex];

  const handleSubmit = () => {
    // Use answersRef.current to ensure we have the latest answers even if called from a stale closure (timer)
    if (window.confirm("Are you sure you want to submit your test?")) {
      localStorage.removeItem(STORAGE_KEY);
      onFinish(answersRef.current);
    }
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 0) {
          clearInterval(timer);
          // Auto-submit without confirmation when time runs out
          localStorage.removeItem(STORAGE_KEY);
          onFinish(answersRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAnswer = (qId: string, optionIndex: number) => {
    setAnswers(prev => ({
      ...prev,
      [qId]: optionIndex
    }));
  };

  const changeSubject = (subject: Subject) => {
    setActiveSubject(subject);
    setCurrentQuestionIndex(0);
  };

  const navigateNext = () => {
    if (currentQuestionIndex < activeQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      // Move to next subject if available
      const currIdx = subjects.indexOf(activeSubject);
      if (currIdx < subjects.length - 1) {
        changeSubject(subjects[currIdx + 1]);
      } else {
        // Last question of last subject -> Submit
        handleSubmit();
      }
    }
  };

  const handleSkip = () => {
    if (currentQuestion) {
      // Mark as unattempted by removing any existing answer
      setAnswers(prev => {
        const newAnswers = { ...prev };
        delete newAnswers[currentQuestion.id];
        return newAnswers;
      });
      navigateNext();
    }
  };

  const navigatePrev = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const calculateProgress = () => {
    const answeredCount = Object.keys(answers).length;
    return Math.round((answeredCount / questions.length) * 100);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 pb-20">
      {/* Sticky Header */}
      <div className="sticky top-0 z-30 bg-white bg-opacity-95 backdrop-blur-sm border-b shadow-sm mb-6 -mx-4 px-4 py-3">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Mock Test Set #{setNumber}</h2>
            <div className="text-xs text-gray-500">Class 3 • WBBPE Syllabus • Auto-save enabled</div>
          </div>
          
          <div className="flex items-center gap-6">
             <div className="flex items-center gap-2 text-indigo-600 font-mono text-xl font-bold bg-indigo-50 px-4 py-1 rounded-full">
               <Timer className="w-5 h-5" />
               {formatTime(timeLeft)}
             </div>
             <button
               onClick={handleSubmit}
               className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-green-500 text-white px-6 py-2 rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all active:scale-95"
             >
               Submit Test <Send className="w-4 h-4" />
             </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-4 h-2 bg-gray-100 rounded-full overflow-hidden">
          <div 
            className="h-full bg-indigo-500 transition-all duration-500"
            style={{ width: `${calculateProgress()}%` }}
          />
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar Navigation */}
        <div className="lg:w-72 flex-shrink-0 space-y-4">
           {/* Subject List */}
           <div className="bg-white rounded-xl shadow-sm border p-2">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 px-2 pt-2">Subjects</h3>
              {subjects.map(subject => {
                const subjectQCount = questions.filter(q => q.subject === subject).length;
                const answeredInSubject = questions.filter(q => q.subject === subject && answers[q.id] !== undefined).length;
                
                return (
                  <button
                    key={subject}
                    onClick={() => changeSubject(subject)}
                    className={`w-full text-left px-4 py-3 rounded-lg flex justify-between items-center text-sm font-medium transition-colors ${
                      activeSubject === subject 
                      ? 'bg-indigo-600 text-white shadow-md' 
                      : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <span>{subject.split(' ')[0]}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${activeSubject === subject ? 'bg-indigo-500 text-white' : 'bg-gray-200 text-gray-600'}`}>
                      {answeredInSubject}/{subjectQCount}
                    </span>
                  </button>
                );
              })}
           </div>

           {/* Question Palette for Active Subject */}
           <div className="bg-white rounded-xl shadow-sm border p-4">
              <div className="flex items-center gap-2 mb-3">
                <LayoutGrid className="w-4 h-4 text-gray-400" />
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Question Palette</h3>
              </div>
              <div className="grid grid-cols-5 gap-2">
                  {activeQuestions.map((q, idx) => {
                      const isAnswered = answers[q.id] !== undefined;
                      const isCurrent = idx === currentQuestionIndex;
                      
                      let btnClass = "h-8 text-xs font-bold rounded transition-all ";
                      if (isCurrent) {
                          btnClass += "bg-indigo-600 text-white ring-2 ring-offset-1 ring-indigo-600";
                      } else if (isAnswered) {
                          btnClass += "bg-green-100 text-green-700 hover:bg-green-200 border border-green-200";
                      } else {
                          btnClass += "bg-gray-50 text-gray-500 hover:bg-gray-100 border border-gray-200";
                      }

                      return (
                          <button 
                             key={q.id} 
                             onClick={() => setCurrentQuestionIndex(idx)}
                             className={btnClass}
                          >
                             {idx + 1}
                          </button>
                      );
                  })}
              </div>
              <div className="mt-4 flex flex-wrap gap-2 text-xs text-gray-500">
                  <div className="flex items-center gap-1"><div className="w-3 h-3 bg-green-100 border border-green-200 rounded"></div> Answered</div>
                  <div className="flex items-center gap-1"><div className="w-3 h-3 bg-gray-50 border border-gray-200 rounded"></div> Unattempted</div>
                  <div className="flex items-center gap-1"><div className="w-3 h-3 bg-indigo-600 rounded"></div> Current</div>
              </div>
           </div>

           <div className="bg-blue-50 p-4 rounded-xl text-blue-800 text-xs flex items-start gap-2">
             <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
             <p>Use 'Skip' to clear your answer and move next. Progress auto-saves every minute.</p>
           </div>
        </div>

        {/* Question Area */}
        <div className="flex-grow">
           <div className="mb-4 flex justify-between items-center border-b pb-2">
             <h2 className="text-2xl font-bold text-gray-800">{activeSubject}</h2>
             <span className="text-sm font-medium text-gray-500">
                Question {currentQuestionIndex + 1} of {activeQuestions.length}
             </span>
           </div>
           
           {activeQuestions.length === 0 ? (
             <div className="p-10 text-center text-gray-400 bg-gray-50 rounded-lg">
               No questions generated for this section.
             </div>
           ) : currentQuestion && (
             <div>
                <QuestionCard
                   key={currentQuestion.id}
                   question={currentQuestion}
                   questionNumber={currentQuestionIndex + 1}
                   selectedOptionIndex={answers[currentQuestion.id]}
                   onSelect={(optIndex) => handleAnswer(currentQuestion.id, optIndex)}
                 />

                 {/* Navigation Buttons */}
                 <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-6">
                    <button 
                        onClick={navigatePrev}
                        disabled={currentQuestionIndex === 0}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium transition-all ${
                            currentQuestionIndex === 0 
                            ? 'text-gray-300 bg-gray-50 cursor-not-allowed' 
                            : 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
                        }`}
                    >
                        <ChevronLeft className="w-4 h-4" /> Previous
                    </button>

                    <div className="flex gap-3 w-full sm:w-auto">
                        <button 
                            onClick={handleSkip}
                            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 text-amber-700 bg-amber-50 rounded-lg hover:bg-amber-100 border border-amber-200 font-medium transition-colors"
                        >
                            <SkipForward className="w-4 h-4" /> Skip
                        </button>
                        <button 
                            onClick={navigateNext}
                            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-8 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-md hover:shadow-lg font-bold transition-all"
                        >
                            {currentQuestionIndex === activeQuestions.length - 1 && subjects.indexOf(activeSubject) === subjects.length - 1 
                               ? 'Finish' 
                               : (currentQuestionIndex === activeQuestions.length - 1 ? 'Next Section' : 'Next')
                            }
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                 </div>
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

export default TestView;