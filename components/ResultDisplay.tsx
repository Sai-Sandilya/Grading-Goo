
import React from 'react';
import type { GradingResult, QuestionFeedback } from '../types';

interface ResultDisplayProps {
  result: GradingResult;
}

const getGradeColor = (grade: string) => {
  if (grade.startsWith('A')) return 'text-green-500';
  if (grade.startsWith('B')) return 'text-blue-500';
  if (grade.startsWith('C')) return 'text-yellow-500';
  if (grade.startsWith('D')) return 'text-orange-500';
  return 'text-red-500';
};

const ScoreCircle: React.FC<{ score: number, maxScore: number }> = ({ score, maxScore }) => {
    const percentage = maxScore > 0 ? (score / maxScore) * 100 : 0;
    const circumference = 2 * Math.PI * 20; // 20 is radius
    const offset = circumference - (percentage / 100) * circumference;

    return (
        <div className="relative flex items-center justify-center w-24 h-24">
            <svg className="w-full h-full" viewBox="0 0 44 44">
                <circle className="text-gray-200 dark:text-gray-700" strokeWidth="4" stroke="currentColor" fill="transparent" r="20" cx="22" cy="22" />
                <circle
                    className="text-indigo-500"
                    strokeWidth="4"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="transparent"
                    r="20"
                    cx="22"
                    cy="22"
                    style={{ transform: 'rotate(-90deg)', transformOrigin: 'center' }}
                />
            </svg>
            <span className="absolute text-lg font-bold text-gray-800 dark:text-gray-200">{score}/{maxScore}</span>
        </div>
    );
};

const QuestionFeedbackCard: React.FC<{ item: QuestionFeedback }> = ({ item }) => (
    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm transition-all duration-300 hover:shadow-md">
        <div className="flex justify-between items-start mb-3">
            <h4 className="font-bold text-lg text-gray-800 dark:text-gray-200">Question {item.questionNumber}</h4>
            <span className={`font-bold text-md px-3 py-1 rounded-full text-sm ${item.isCorrect ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300' : 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300'}`}>
                {item.score}/{item.maxScore}
            </span>
        </div>

        <div className="mb-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-md">
            <p className="font-semibold text-sm text-gray-600 dark:text-gray-400">Question:</p>
            <p className="text-gray-800 dark:text-gray-200 text-sm">{item.questionText}</p>
        </div>

        <div className="space-y-3 text-sm">
            <div>
                <p className="font-semibold text-gray-600 dark:text-gray-400">Student's Answer:</p>
                <p className="text-gray-700 dark:text-gray-300 italic pl-2 border-l-2 border-gray-200 dark:border-gray-600">"{item.studentAnswer}"</p>
            </div>
             <div>
                <p className="font-semibold text-gray-600 dark:text-gray-400">Correct Answer:</p>
                <p className="text-gray-700 dark:text-gray-300 pl-2 border-l-2 border-gray-200 dark:border-gray-600">"{item.correctAnswer}"</p>
            </div>
            <div>
                <p className="font-semibold text-gray-600 dark:text-gray-400">Feedback:</p>
                <p className="text-gray-700 dark:text-gray-300 pl-2 border-l-2 border-gray-200 dark:border-gray-600">{item.feedback}</p>
            </div>
        </div>
    </div>
);


const ResultDisplay: React.FC<ResultDisplayProps> = ({ result }) => {
  return (
    <div className="w-full max-w-4xl mx-auto space-y-8 p-4 sm:p-6">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4 text-center">Grading Report</h2>

        {(result.studentName || result.studentID || result.studentClass) && (
            <div className="border-t border-b border-gray-200 dark:border-gray-700 my-6 py-4 px-2">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-3 text-left">Student Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-left text-sm">
                {result.studentName && (
                <div>
                    <p className="font-medium text-gray-500 dark:text-gray-400">Name</p>
                    <p className="text-gray-800 dark:text-gray-200">{result.studentName}</p>
                </div>
                )}
                {result.studentID && (
                <div>
                    <p className="font-medium text-gray-500 dark:text-gray-400">Student ID</p>
                    <p className="text-gray-800 dark:text-gray-200">{result.studentID}</p>
                </div>
                )}
                {result.studentClass && (
                <div>
                    <p className="font-medium text-gray-500 dark:text-gray-400">Class</p>
                    <p className="text-gray-800 dark:text-gray-200">{result.studentClass}</p>
                </div>
                )}
            </div>
            </div>
        )}
        
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-12 text-center">
            <ScoreCircle score={result.totalScore} maxScore={result.maxPossibleScore} />
            <div>
                <p className={`text-5xl font-extrabold tracking-tight ${getGradeColor(result.overallGrade)}`}>{result.overallGrade}</p>
                <p className="text-gray-500 dark:text-gray-400 mt-1">Overall Grade</p>
            </div>
        </div>
        <div className="mt-6 text-left p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
            <h3 className="font-semibold text-gray-800 dark:text-gray-200 mb-2">Overall Feedback</h3>
            <p className="text-gray-600 dark:text-gray-300">{result.overallFeedback}</p>
        </div>
      </div>
      
      <div className="space-y-4">
        <h3 className="text-xl font-bold text-gray-800 dark:text-white px-2">Detailed Breakdown</h3>
        {result.detailedFeedback.map((item, index) => (
            <QuestionFeedbackCard key={index} item={item} />
        ))}
      </div>
    </div>
  );
};

export default ResultDisplay;
