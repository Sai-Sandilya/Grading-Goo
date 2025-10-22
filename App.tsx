import React, { useState, useCallback } from 'react';
import FileUpload from './components/FileUpload';
import ResultDisplay from './components/ResultDisplay';
import Spinner from './components/Spinner';
import Header from './components/Header';
import { gradeAnswerSheet } from './services/geminiService';
import { fileToGenerativePart } from './utils/fileUtils';
import type { GradingResult } from './types';

const App: React.FC = () => {
  const [questionPaper, setQuestionPaper] = useState<File | null>(null);
  const [answerKey, setAnswerKey] = useState<File | null>(null);
  const [answerSheet, setAnswerSheet] = useState<File | null>(null);
  const [answersOnQP, setAnswersOnQP] = useState<boolean>(false);
  
  const [gradingResult, setGradingResult] = useState<GradingResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const isButtonDisabled = isLoading || !questionPaper || (!answersOnQP && !answerSheet);

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const isChecked = e.target.checked;
    setAnswersOnQP(isChecked);
    if (isChecked) {
      // Clear selected answer sheet file if user checks the box
      const fileInput = document.getElementById('answer-sheet') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
      setAnswerSheet(null);
    }
  };

  const handleGrade = useCallback(async () => {
    if (!questionPaper || (!answersOnQP && !answerSheet)) {
      setError("Please upload the question paper and the student's answers.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setGradingResult(null);

    try {
      const questionPaperPart = await fileToGenerativePart(questionPaper);
      const studentAnswersPart = answersOnQP || !answerSheet ? null : await fileToGenerativePart(answerSheet);
      const answerKeyPart = !answerKey ? null : await fileToGenerativePart(answerKey);

      const result = await gradeAnswerSheet(
        { inlineData: questionPaperPart },
        studentAnswersPart ? { inlineData: studentAnswersPart } : null,
        answerKeyPart ? { inlineData: answerKeyPart } : null
      );
      setGradingResult(result);
    } catch (e) {
      console.error(e);
      setError(e instanceof Error ? e.message : "An unknown error occurred during grading.");
    } finally {
      setIsLoading(false);
    }
  }, [questionPaper, answerKey, answerSheet, answersOnQP]);
  
  const handleReset = () => {
      setGradingResult(null);
      setQuestionPaper(null);
      setAnswerKey(null);
      setAnswerSheet(null);
      setError(null);
      setAnswersOnQP(false);
      // Reset file inputs for UX convenience
      (document.getElementById('question-paper') as HTMLInputElement).value = '';
      const answerKeyInput = (document.getElementById('answer-key') as HTMLInputElement);
      if(answerKeyInput) answerKeyInput.value = '';
      const answerSheetInput = (document.getElementById('answer-sheet') as HTMLInputElement);
      if(answerSheetInput) answerSheetInput.value = '';
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="text-center mt-10">
          <Spinner />
          <p className="mt-4 text-lg font-medium text-gray-600 dark:text-gray-400 animate-pulse">
              AI is grading the paper... This may take a moment.
          </p>
        </div>
      );
    }

    if (gradingResult) {
      return (
        <div>
          <ResultDisplay result={gradingResult} />
          <div className="text-center mt-8">
              <button
                  onClick={handleReset}
                  className="px-6 py-2 bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300 font-semibold rounded-lg hover:bg-indigo-200 dark:hover:bg-indigo-900 transition-colors"
              >
                  Grade Another Sheet
              </button>
          </div>
        </div>
      );
    }

    return (
      <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 p-6 sm:p-8 rounded-xl shadow-lg">
        <h2 className="text-xl font-semibold mb-1">Upload Your Documents</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Provide the question paper and the student's answers. An answer key is optional.</p>
        <div className={`grid grid-cols-1 ${answersOnQP ? 'md:grid-cols-2' : 'md:grid-cols-3'} gap-6`}>
          <FileUpload id="question-paper" title="Question Paper" onFileSelect={setQuestionPaper} />
          {!answersOnQP && (
            <FileUpload id="answer-sheet" title="Student Answer Sheet" onFileSelect={setAnswerSheet} />
          )}
           <FileUpload id="answer-key" title="Answer Key (Optional)" onFileSelect={setAnswerKey} />
        </div>
         <div className="mt-6 text-center">
           <div className="inline-flex items-center">
            <input
              id="answers-on-qp"
              type="checkbox"
              checked={answersOnQP}
              onChange={handleCheckboxChange}
              className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 dark:border-gray-600 rounded bg-gray-100 dark:bg-gray-900"
            />
            <label htmlFor="answers-on-qp" className="ml-3 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Student answers are written on the Question Paper
            </label>
           </div>
        </div>
        <div className="mt-8 flex flex-col items-center">
          <button
            onClick={handleGrade}
            disabled={isButtonDisabled}
            className="w-full sm:w-auto px-8 py-3 bg-indigo-600 text-white font-bold rounded-lg shadow-md hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed disabled:shadow-none transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-gray-800"
          >
            Grade Sheet
          </button>
          {error && <p className="mt-4 text-red-500 dark:text-red-400">{error}</p>}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans">
      <Header />
      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        {renderContent()}
      </main>
    </div>
  );
};

export default App;
