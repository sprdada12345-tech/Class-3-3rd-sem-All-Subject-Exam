import React from 'react';
import { Question, UserAnswers, Subject } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Award, BookOpen, RefreshCw } from 'lucide-react';

interface ResultDashboardProps {
  questions: Question[];
  userAnswers: UserAnswers;
  onReview: () => void;
  onHome: () => void;
}

const ResultDashboard: React.FC<ResultDashboardProps> = ({ questions, userAnswers, onReview, onHome }) => {
  let totalScore = 0;
  const subjectScores: Record<string, { total: number; score: number }> = {};

  // Initialize subjects
  Object.values(Subject).forEach(s => {
    subjectScores[s] = { total: 0, score: 0 };
  });

  questions.forEach(q => {
    subjectScores[q.subject].total++;
    if (userAnswers[q.id] === q.correctOptionIndex) {
      totalScore++;
      subjectScores[q.subject].score++;
    }
  });

  const percentage = Math.round((totalScore / questions.length) * 100);
  
  const chartData = [
    { name: 'Correct', value: totalScore },
    { name: 'Incorrect/Skipped', value: questions.length - totalScore },
  ];
  const COLORS = ['#10B981', '#F43F5E'];

  let message = "Keep practicing!";
  if (percentage >= 80) message = "Excellent work!";
  else if (percentage >= 60) message = "Good job!";
  else if (percentage >= 40) message = "You can do better!";

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-indigo-600 p-8 text-center text-white">
          <Award className="w-16 h-16 mx-auto mb-4 text-yellow-300" />
          <h2 className="text-3xl font-bold mb-2">Test Completed</h2>
          <p className="text-indigo-100 opacity-90">{message}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-8">
          <div className="flex flex-col items-center justify-center">
             <div className="h-64 w-full">
               <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                   <Pie
                     data={chartData}
                     cx="50%"
                     cy="50%"
                     innerRadius={60}
                     outerRadius={80}
                     paddingAngle={5}
                     dataKey="value"
                   >
                     {chartData.map((entry, index) => (
                       <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                     ))}
                   </Pie>
                   <Tooltip />
                   <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" className="text-2xl font-bold fill-gray-700">
                     {totalScore}/{questions.length}
                   </text>
                 </PieChart>
               </ResponsiveContainer>
             </div>
             <p className="text-gray-500 font-medium mt-2">Total Score</p>
          </div>

          <div className="space-y-4">
             <h3 className="font-bold text-gray-800 text-lg border-b pb-2">Subject Wise Breakdown</h3>
             {Object.entries(subjectScores).map(([sub, data]) => (
               <div key={sub} className="flex flex-col">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">{sub.split(' ')[0]}</span>
                    <span className="font-bold text-gray-800">{data.score}/{data.total}</span>
                  </div>
                  <div className="h-2 w-full bg-gray-100 rounded-full">
                    <div 
                      className={`h-full rounded-full ${data.score/data.total >= 0.6 ? 'bg-green-500' : 'bg-orange-400'}`}
                      style={{ width: `${(data.score / (data.total || 1)) * 100}%` }}
                    />
                  </div>
               </div>
             ))}
          </div>
        </div>

        <div className="bg-gray-50 p-6 flex flex-col sm:flex-row gap-4 justify-center items-center border-t">
          <button 
            onClick={onReview}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-md"
          >
            <BookOpen className="w-5 h-5" />
            Check Question & Answer Key
          </button>
          <button 
            onClick={onHome}
            className="flex items-center gap-2 bg-white hover:bg-gray-100 text-gray-700 border border-gray-300 px-8 py-3 rounded-xl font-bold transition-all"
          >
            <RefreshCw className="w-5 h-5" />
            Take Another Test
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResultDashboard;