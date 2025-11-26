import React, { useState } from 'react';
import { generateTestSet } from './services/geminiService';
import { AppStatus, Question, UserAnswers } from './types';
import TestView from './components/TestView';
import ResultDashboard from './components/ResultDashboard';
import ReviewList from './components/ReviewList';
import { BookOpen, Sparkles, Loader2 } from 'lucide-react';

function App() {
  const [status, setStatus] = useState<AppStatus>(AppStatus.HOME);
  const [currentSet, setCurrentSet] = useState<number>(0);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [userAnswers, setUserAnswers] = useState<UserAnswers>({});
  const [loadingText, setLoadingText] = useState("");

  const startTest = async (setNumber: number) => {
    setStatus(AppStatus.GENERATING);
    setCurrentSet(setNumber);
    setLoadingText("Initializing AI Teacher...");
    
    // Simulate steps for better UX
    setTimeout(() => setLoadingText("Preparing Bengali Questions..."), 1000);
    setTimeout(() => setLoadingText("Setting English Grammar..."), 2500);
    setTimeout(() => setLoadingText("Calculating Math Problems..."), 4000);
    setTimeout(() => setLoadingText("Observing Nature (EVS)..."), 5500);
    
    try {
      const generatedQuestions = await generateTestSet(setNumber);
      if (generatedQuestions.length === 0) {
        alert("Failed to generate questions. Please check your API Key or try again.");
        setStatus(AppStatus.HOME);
        return;
      }
      setQuestions(generatedQuestions);
      setUserAnswers({});
      setStatus(AppStatus.TESTING);
    } catch (error) {
      console.error(error);
      alert("Something went wrong.");
      setStatus(AppStatus.HOME);
    }
  };

  const handleFinishTest = (answers: UserAnswers) => {
    setUserAnswers(answers);
    setStatus(AppStatus.RESULT);
  };

  const renderContent = () => {
    switch (status) {
      case AppStatus.HOME:
        return (
          <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-100 flex items-center justify-center p-4">
            <div className="max-w-4xl w-full bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row">
              <div className="md:w-1/2 bg-indigo-600 p-12 text-white flex flex-col justify-center relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
                  <svg className="w-full h-full" viewBox="0 0 100 100">
                    <circle cx="20" cy="20" r="20" fill="currentColor"/>
                    <rect x="60" y="60" width="30" height="30" fill="currentColor"/>
                  </svg>
                </div>
                <h1 className="text-4xl font-extrabold mb-6 relative z-10">Class 3 <br/>Mock Test</h1>
                <p className="text-indigo-100 text-lg mb-8 relative z-10">
                  Comprehensive evaluation for WBBPE Syllabus. <br/>
                  <span className="text-sm opacity-75 mt-2 block">Bengali • English • Math • EVS</span>
                </p>
                <div className="flex items-center gap-2 text-sm bg-indigo-700 w-fit px-4 py-2 rounded-lg">
                  <Sparkles className="w-4 h-4 text-yellow-300" />
                  <span>AI-Powered Questions</span>
                </div>
              </div>
              
              <div className="md:w-1/2 p-12 flex flex-col justify-center items-center gap-6">
                <div className="text-center mb-4">
                  <h2 className="text-2xl font-bold text-gray-800">Choose a Question Set</h2>
                  <p className="text-gray-500">Each set contains 60 unique questions.</p>
                </div>
                
                <button 
                  onClick={() => startTest(1)}
                  className="w-full group relative flex items-center justify-between p-6 bg-white border-2 border-indigo-100 rounded-xl hover:border-indigo-500 hover:shadow-lg transition-all"
                >
                  <div className="flex items-center gap-4">
                    <div className="bg-indigo-100 p-3 rounded-full text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                      <BookOpen className="w-6 h-6" />
                    </div>
                    <div className="text-left">
                      <h3 className="font-bold text-lg text-gray-800">Attempt Set 1</h3>
                      <p className="text-xs text-gray-500">Standard Difficulty</p>
                    </div>
                  </div>
                  <span className="text-indigo-600 font-bold">&rarr;</span>
                </button>

                <button 
                  onClick={() => startTest(2)}
                  className="w-full group relative flex items-center justify-between p-6 bg-white border-2 border-green-100 rounded-xl hover:border-green-500 hover:shadow-lg transition-all"
                >
                   <div className="flex items-center gap-4">
                    <div className="bg-green-100 p-3 rounded-full text-green-600 group-hover:bg-green-600 group-hover:text-white transition-colors">
                      <BookOpen className="w-6 h-6" />
                    </div>
                    <div className="text-left">
                      <h3 className="font-bold text-lg text-gray-800">Attempt Set 2</h3>
                      <p className="text-xs text-gray-500">Varied Logic</p>
                    </div>
                  </div>
                  <span className="text-green-600 font-bold">&rarr;</span>
                </button>
              </div>
            </div>
          </div>
        );

      case AppStatus.GENERATING:
        return (
          <div className="min-h-screen bg-indigo-50 flex flex-col items-center justify-center p-4">
             <div className="bg-white p-8 rounded-2xl shadow-xl flex flex-col items-center max-w-sm w-full text-center">
                <div className="relative mb-6">
                  <div className="absolute inset-0 bg-indigo-200 rounded-full animate-ping opacity-25"></div>
                  <Loader2 className="w-12 h-12 text-indigo-600 animate-spin relative z-10" />
                </div>
                <h2 className="text-xl font-bold text-gray-800 mb-2">Generating Exam Paper</h2>
                <p className="text-indigo-600 font-medium animate-pulse">{loadingText}</p>
                <p className="text-xs text-gray-400 mt-4">This uses AI and may take up to 20 seconds.</p>
             </div>
          </div>
        );

      case AppStatus.TESTING:
        return <TestView questions={questions} onFinish={handleFinishTest} setNumber={currentSet} />;

      case AppStatus.RESULT:
        return <ResultDashboard 
                  questions={questions} 
                  userAnswers={userAnswers} 
                  onReview={() => setStatus(AppStatus.REVIEW)} 
                  onHome={() => setStatus(AppStatus.HOME)} 
               />;

      case AppStatus.REVIEW:
        return <ReviewList questions={questions} userAnswers={userAnswers} onBack={() => setStatus(AppStatus.RESULT)} />;

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {renderContent()}
    </div>
  );
}

export default App;