import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Question, QuestionAttempt, MCQData, TFData, FITBData, SAQData } from '../types';
import { LOCAL_STORAGE_KEYS } from '../utils/constants';
import { ChevronLeft, ChevronRight, Send, Clock } from 'lucide-react';
import DifficultyBadge from '../components/DifficultyBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import { questionService } from '../services/questionService';
import { toast } from 'react-toastify';

const Attempt: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [attemptData, setAttemptData] = useState<QuestionAttempt | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    // Try to get data from navigation state first
    const generationData = location.state?.generationData;
    
    if (generationData) {
      const newAttemptData: QuestionAttempt = {
        generationId: generationData.generationId,
        questions: generationData.questions,
        userAnswers: {},
        currentQuestionIndex: 0,
        isSubmitted: false,
      };
      setAttemptData(newAttemptData);
      localStorage.setItem(LOCAL_STORAGE_KEYS.CURRENT_ATTEMPT, JSON.stringify(newAttemptData));
    } else {
      // Try to get from localStorage (for retry or refresh)
      const savedAttempt = localStorage.getItem(LOCAL_STORAGE_KEYS.CURRENT_ATTEMPT);
      if (savedAttempt) {
        try {
          const parsedAttempt = JSON.parse(savedAttempt);
          setAttemptData(parsedAttempt);
        } catch (error) {
          toast.error('Failed to load question data');
          navigate('/generator');
          return;
        }
      } else {
        toast.error('No questions found. Please generate questions first.');
        navigate('/generator');
        return;
      }
    }
    
    setLoading(false);
  }, [location, navigate]);

  const handleAnswerChange = (questionId: string, answer: number | string) => {
    if (!attemptData) return;
    
    const updatedAttemptData = {
      ...attemptData,
      userAnswers: {
        ...attemptData.userAnswers,
        [questionId]: answer,
      },
    };
    
    setAttemptData(updatedAttemptData);
    localStorage.setItem(LOCAL_STORAGE_KEYS.CURRENT_ATTEMPT, JSON.stringify(updatedAttemptData));
  };

  const handleNextQuestion = () => {
    if (!attemptData) return;
    
    const nextIndex = Math.min(attemptData.currentQuestionIndex + 1, attemptData.questions.length - 1);
    const updatedAttemptData = {
      ...attemptData,
      currentQuestionIndex: nextIndex,
    };
    
    setAttemptData(updatedAttemptData);
    localStorage.setItem(LOCAL_STORAGE_KEYS.CURRENT_ATTEMPT, JSON.stringify(updatedAttemptData));
  };

  const handlePreviousQuestion = () => {
    if (!attemptData) return;
    
    const prevIndex = Math.max(attemptData.currentQuestionIndex - 1, 0);
    const updatedAttemptData = {
      ...attemptData,
      currentQuestionIndex: prevIndex,
    };
    
    setAttemptData(updatedAttemptData);
    localStorage.setItem(LOCAL_STORAGE_KEYS.CURRENT_ATTEMPT, JSON.stringify(updatedAttemptData));
  };

  const handleSubmit = async () => {
    if (!attemptData) return;
    
    const unansweredQuestions = attemptData.questions.filter(
      (question) => !(question._id in attemptData.userAnswers)
    );
    
    if (unansweredQuestions.length > 0) {
      const confirmSubmit = window.confirm(
        `You have ${unansweredQuestions.length} unanswered questions. Do you want to submit anyway?`
      );
      if (!confirmSubmit) return;
    }
    
    setSubmitting(true);
    
    try {
      // Calculate results
      const results = attemptData.questions.map((question) => {
        const userAnswer = attemptData.userAnswers[question._id];
        let isCorrect = false;
        
        if (userAnswer !== undefined) {
          switch (question.type) {
            case 'MCQ':
            case 'TF':
              isCorrect = userAnswer === (question.data as MCQData | TFData).answer;
              break;
            case 'FITB':
              const fitbAnswer = (question.data as FITBData).answer.toLowerCase().trim();
              const userFitbAnswer = (userAnswer as string).toLowerCase().trim();
              isCorrect = fitbAnswer === userFitbAnswer;
              break;
            case 'SAQ':
              // For SAQ, we'll consider any non-empty answer as correct for now
              // In a real app, this would need more sophisticated checking
              isCorrect = (userAnswer as string).trim().length > 0;
              break;
          }
        }
        
        return {
          questionId: question._id,
          question,
          userAnswer,
          isCorrect,
        };
      });
      
      const score = results.filter(result => result.isCorrect).length;
      const total = attemptData.questions.length;
      const percentage = Math.round((score / total) * 100);
      
      // Calculate difficulty breakdown
      const breakdown = {
        easy: { correct: 0, total: 0 },
        medium: { correct: 0, total: 0 },
        hard: { correct: 0, total: 0 },
      };
      
      results.forEach(result => {
        const difficulty = result.question.difficulty;
        breakdown[difficulty].total++;
        if (result.isCorrect) {
          breakdown[difficulty].correct++;
        }
      });

      // Prepare data for backend submission (matching the exact format you provided)
      const submissionData = {
        generationId: attemptData.generationId,
        score: {
          total,
          correct: score,
          percent: percentage,
          breakdown,
        },
        userAnswers: results.map(result => ({
          questionId: result.questionId,
          selectedOption: result.userAnswer || '',
          isCorrect: result.isCorrect,
        })),
      };

      // Submit results to backend
      try {
        await questionService.submitScore(submissionData);
        console.log('Quiz results submitted successfully');
        
        // Clear cached history so it refreshes with new data
        localStorage.removeItem(LOCAL_STORAGE_KEYS.CACHED_HISTORY);
        
        toast.success('Quiz completed and results saved!');
      } catch (error) {
        console.error('Failed to submit quiz results:', error);
        toast.error('Quiz completed but failed to save results. Please check your connection.');
      }
      
      const submittedAttemptData = {
        ...attemptData,
        isSubmitted: true,
      };
      
      setAttemptData(submittedAttemptData);
      localStorage.setItem(LOCAL_STORAGE_KEYS.CURRENT_ATTEMPT, JSON.stringify(submittedAttemptData));
      
      navigate('/result', {
        state: {
          results,
          score,
          total,
          percentage,
          breakdown,
          generationId: attemptData.generationId,
        },
      });
    } catch (error) {
      console.error('Error during submission:', error);
      toast.error('Failed to submit quiz. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (!attemptData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 dark:text-gray-400">No questions available</p>
          <button
            onClick={() => navigate('/generator')}
            className="mt-4 text-blue-600 hover:text-blue-500"
          >
            Generate Questions
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = attemptData.questions[attemptData.currentQuestionIndex];
  const progress = ((attemptData.currentQuestionIndex + 1) / attemptData.questions.length) * 100;
  const answeredCount = Object.keys(attemptData.userAnswers).length;

  const renderQuestionInput = (question: Question) => {
    const userAnswer = attemptData.userAnswers[question._id];

    switch (question.type) {
      case 'MCQ':
        const mcqData = question.data as MCQData;
        return (
          <div className="space-y-3">
            {mcqData.options.map((option, index) => (
              <label
                key={index}
                className="flex items-center space-x-3 p-3 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors"
              >
                <input
                  type="radio"
                  name={`question-${question._id}`}
                  value={index}
                  checked={userAnswer === index}
                  onChange={() => handleAnswerChange(question._id, index)}
                  className="text-blue-600 focus:ring-blue-500"
                />
                <span className="text-gray-900 dark:text-white">{option}</span>
              </label>
            ))}
          </div>
        );

      case 'TF':
        return (
          <div className="space-y-3">
            {['True', 'False'].map((option, index) => (
              <label
                key={index}
                className="flex items-center space-x-3 p-3 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors"
              >
                <input
                  type="radio"
                  name={`question-${question._id}`}
                  value={index}
                  checked={userAnswer === index}
                  onChange={() => handleAnswerChange(question._id, index)}
                  className="text-blue-600 focus:ring-blue-500"
                />
                <span className="text-gray-900 dark:text-white">{option}</span>
              </label>
            ))}
          </div>
        );

      case 'FITB':
        return (
          <input
            type="text"
            value={(userAnswer as string) || ''}
            onChange={(e) => handleAnswerChange(question._id, e.target.value)}
            placeholder="Type your answer here..."
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        );

      case 'SAQ':
        return (
          <textarea
            rows={4}
            value={(userAnswer as string) || ''}
            onChange={(e) => handleAnswerChange(question._id, e.target.value)}
            placeholder="Write your answer here..."
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Question {attemptData.currentQuestionIndex + 1} of {attemptData.questions.length}
          </span>
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {answeredCount}/{attemptData.questions.length} answered
          </span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-white dark:bg-gray-800 shadow-sm rounded-lg p-6 md:p-8 mb-6">
        <div className="mb-6">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <DifficultyBadge difficulty={currentQuestion.difficulty} />
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {currentQuestion.subtopic}
            </span>
          </div>
          
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
            {currentQuestion.question}
          </h2>
          
          {renderQuestionInput(currentQuestion)}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-between items-center">
        <button
          onClick={handlePreviousQuestion}
          disabled={attemptData.currentQuestionIndex === 0}
          className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Previous</span>
        </button>

        <div className="flex space-x-3">
          {attemptData.currentQuestionIndex === attemptData.questions.length - 1 ? (
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex items-center space-x-2 px-6 py-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 border border-transparent rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <LoadingSpinner size="small" className="text-white" />
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  <span>Submit Quiz</span>
                </>
              )}
            </button>
          ) : (
            <button
              onClick={handleNextQuestion}
              className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 border border-transparent rounded-lg transition-colors"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Question Overview */}
      <div className="mt-8 bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
          Question Overview
        </h3>
        <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
          {attemptData.questions.map((_, index) => (
            <button
              key={index}
              onClick={() => {
                const updatedAttemptData = {
                  ...attemptData,
                  currentQuestionIndex: index,
                };
                setAttemptData(updatedAttemptData);
                localStorage.setItem(LOCAL_STORAGE_KEYS.CURRENT_ATTEMPT, JSON.stringify(updatedAttemptData));
              }}
              className={`w-8 h-8 rounded text-xs font-medium transition-colors ${
                index === attemptData.currentQuestionIndex
                  ? 'bg-blue-600 text-white'
                  : attemptData.questions[index]._id in attemptData.userAnswers
                  ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                  : 'bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-400'
              }`}
            >
              {index + 1}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Attempt;