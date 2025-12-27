import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Question, MCQData, TFData, FITBData, SAQData } from '../types';
import { LOCAL_STORAGE_KEYS } from '../utils/constants';
import { CheckCircle, XCircle, RotateCcw, Home, Trophy, Target } from 'lucide-react';
import DifficultyBadge from '../components/DifficultyBadge';
import { toast } from 'react-toastify';

interface ResultData {
  questionId: string;
  question: Question;
  userAnswer: number | string | undefined;
  isCorrect: boolean;
}

interface ScoreBreakdown {
  easy: { correct: number; total: number };
  medium: { correct: number; total: number };
  hard: { correct: number; total: number };
}

const Result: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const {
    results,
    score,
    total,
    percentage,
    breakdown,
    generationId,
  } = location.state || {};

  useEffect(() => {
    if (!results) {
      toast.error('No results found');
      navigate('/generator');
    }
  }, [results, navigate]);

  const handleRetry = () => {
    const savedAttempt = localStorage.getItem(LOCAL_STORAGE_KEYS.CURRENT_ATTEMPT);
    if (savedAttempt) {
      try {
        const attemptData = JSON.parse(savedAttempt);
        // Reset the attempt data for retry
        const retryData = {
          ...attemptData,
          userAnswers: {},
          currentQuestionIndex: 0,
          isSubmitted: false,
        };
        localStorage.setItem(LOCAL_STORAGE_KEYS.CURRENT_ATTEMPT, JSON.stringify(retryData));
        navigate('/attempt');
      } catch (error) {
        toast.error('Failed to retry. Please generate new questions.');
        navigate('/generator');
      }
    } else {
      toast.error('No questions available for retry');
      navigate('/generator');
    }
  };

  const getScoreColor = (percentage: number) => {
    if (percentage >= 80) return 'text-green-600 dark:text-green-400';
    if (percentage >= 60) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getScoreBgColor = (percentage: number) => {
    if (percentage >= 80) return 'bg-green-100 dark:bg-green-900/20';
    if (percentage >= 60) return 'bg-yellow-100 dark:bg-yellow-900/20';
    return 'bg-red-100 dark:bg-red-900/20';
  };

  const renderAnswer = (question: Question, userAnswer: number | string | undefined) => {
    switch (question.type) {
      case 'MCQ':
        const mcqData = question.data as MCQData;
        const correctMcqIndex = mcqData.answer;
        const userMcqIndex = userAnswer as number;
        
        return (
          <div className="space-y-2">
            {mcqData.options.map((option, index) => (
              <div
                key={index}
                className={`p-3 rounded-lg border ${
                  index === correctMcqIndex
                    ? 'bg-green-50 border-green-200 text-green-800 dark:bg-green-900/20 dark:border-green-700 dark:text-green-300'
                    : index === userMcqIndex && index !== correctMcqIndex
                    ? 'bg-red-50 border-red-200 text-red-800 dark:bg-red-900/20 dark:border-red-700 dark:text-red-300'
                    : 'bg-gray-50 border-gray-200 text-gray-700 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-300'
                }`}
              >
                <div className="flex items-center space-x-2">
                  {index === correctMcqIndex && <CheckCircle className="h-4 w-4" />}
                  {index === userMcqIndex && index !== correctMcqIndex && <XCircle className="h-4 w-4" />}
                  <span>{option}</span>
                </div>
              </div>
            ))}
          </div>
        );

      case 'TF':
        const tfData = question.data as TFData;
        const correctTfAnswer = tfData.answer === 1 ? 'True' : 'False';
        const userTfAnswer = userAnswer !== undefined ? (userAnswer === 1 ? 'True' : 'False') : 'Not answered';
        
        return (
          <div className="space-y-2">
            <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg dark:bg-green-900/20 dark:border-green-700">
              <span className="text-green-800 dark:text-green-300">Correct Answer: {correctTfAnswer}</span>
              <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
            </div>
            <div className={`flex items-center justify-between p-3 rounded-lg border ${
              userTfAnswer === correctTfAnswer
                ? 'bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-900/20 dark:border-blue-700 dark:text-blue-300'
                : 'bg-red-50 border-red-200 text-red-800 dark:bg-red-900/20 dark:border-red-700 dark:text-red-300'
            }`}>
              <span>Your Answer: {userTfAnswer}</span>
              {userTfAnswer === correctTfAnswer ? 
                <CheckCircle className="h-4 w-4" /> : 
                <XCircle className="h-4 w-4" />
              }
            </div>
          </div>
        );

      case 'FITB':
        const fitbData = question.data as FITBData;
        const correctFitbAnswer = fitbData.answer;
        const userFitbAnswer = (userAnswer as string) || 'Not answered';
        const isCorrect = userFitbAnswer.toLowerCase().trim() === correctFitbAnswer.toLowerCase().trim();
        
        return (
          <div className="space-y-2">
            <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg dark:bg-green-900/20 dark:border-green-700">
              <span className="text-green-800 dark:text-green-300">Correct Answer: {correctFitbAnswer}</span>
              <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
            </div>
            <div className={`flex items-center justify-between p-3 rounded-lg border ${
              isCorrect
                ? 'bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-900/20 dark:border-blue-700 dark:text-blue-300'
                : 'bg-red-50 border-red-200 text-red-800 dark:bg-red-900/20 dark:border-red-700 dark:text-red-300'
            }`}>
              <span>Your Answer: {userFitbAnswer}</span>
              {isCorrect ? 
                <CheckCircle className="h-4 w-4" /> : 
                <XCircle className="h-4 w-4" />
              }
            </div>
          </div>
        );

      case 'SAQ':
        const saqData = question.data as SAQData;
        const userSaqAnswer = (userAnswer as string) || 'Not answered';
        
        return (
          <div className="space-y-3">
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg dark:bg-green-900/20 dark:border-green-700">
              <div className="flex items-center space-x-2 mb-2">
                <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
                <span className="font-medium text-green-800 dark:text-green-300">Sample Answer:</span>
              </div>
              <p className="text-green-700 dark:text-green-300">{saqData.answer}</p>
            </div>
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg dark:bg-blue-900/20 dark:border-blue-700">
              <div className="flex items-center space-x-2 mb-2">
                <Target className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <span className="font-medium text-blue-800 dark:text-blue-300">Your Answer:</span>
              </div>
              <p className="text-blue-700 dark:text-blue-300">{userSaqAnswer}</p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  if (!results) {
    return null;
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      {/* Score Summary */}
      <div className={`${getScoreBgColor(percentage)} rounded-lg p-6 mb-8`}>
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <Trophy className={`h-12 w-12 ${getScoreColor(percentage)}`} />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Quiz Complete!
          </h1>
          <div className={`text-5xl font-bold ${getScoreColor(percentage)} mb-4`}>
            {percentage}%
          </div>
          <p className="text-lg text-gray-700 dark:text-gray-300">
            You scored {score} out of {total} questions correctly
          </p>
        </div>
      </div>

      {/* Score Breakdown */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          Performance Breakdown
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Object.entries(breakdown).map(([difficulty, stats]) => (
            <div key={difficulty} className="text-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <DifficultyBadge difficulty={difficulty as any} className="mb-2" />
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {stats.correct}/{stats.total}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                {stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0}% correct
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <button
          onClick={handleRetry}
          className="flex-1 flex items-center justify-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <RotateCcw className="h-5 w-5" />
          <span>Retry Quiz</span>
        </button>
        <button
          onClick={() => navigate('/generator')}
          className="flex-1 flex items-center justify-center space-x-2 px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
        >
          <Home className="h-5 w-5" />
          <span>Generate New Quiz</span>
        </button>
      </div>

      {/* Detailed Results */}
      <div className="space-y-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
          Detailed Results
        </h2>
        
        {results.map((result: ResultData, index: number) => (
          <div
            key={result.questionId}
            className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Question {index + 1}
                </span>
                <DifficultyBadge difficulty={result.question.difficulty} />
                {result.isCorrect ? (
                  <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                ) : (
                  <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
                )}
              </div>
            </div>
            
            <div className="mb-4">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                {result.question.question}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {result.question.subtopic}
              </p>
            </div>
            
            <div className="mb-4">
              {renderAnswer(result.question, result.userAnswer)}
            </div>
            
            {/* Explanation */}
            {(result.question.data as any).explanation && (
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <h4 className="font-medium text-blue-900 dark:text-blue-200 mb-2">
                  Explanation:
                </h4>
                <p className="text-blue-800 dark:text-blue-300">
                  {(result.question.data as any).explanation}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Result;