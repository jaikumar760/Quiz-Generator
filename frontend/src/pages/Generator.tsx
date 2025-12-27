import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { questionService } from '../services/questionService';
import { validatePrompt, validateNumQuestions } from '../utils/validation';
import { QUESTION_TYPES, LOCAL_STORAGE_KEYS } from '../utils/constants';
import { Brain, Sparkles } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import { toast } from 'react-toastify';

const Generator: React.FC = () => {
  const [formData, setFormData] = useState({
    message: '',
    numQuestions: 5,
    type: 'MCQ' as keyof typeof QUESTION_TYPES,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'numQuestions' ? parseInt(value) || 0 : value,
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const newErrors: Record<string, string> = {};
    
    if (!validatePrompt(formData.message)) {
      newErrors.message = 'Please provide a more detailed prompt (at least 10 characters)';
    }
    
    if (!validateNumQuestions(formData.numQuestions)) {
      newErrors.numQuestions = 'Number of questions must be between 1 and 20';
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      let response;
      
      switch (formData.type) {
        case 'MCQ':
          response = await questionService.generateMCQ(formData.message, formData.numQuestions);
          break;
        case 'TF':
          response = await questionService.generateTF(formData.message, formData.numQuestions);
          break;
        case 'FITB':
          response = await questionService.generateFITB(formData.message, formData.numQuestions);
          break;
        case 'SA':
          response = await questionService.generateSA(formData.message, formData.numQuestions);
          break;
        default:
          throw new Error('Invalid question type');
      }

      // Store the current attempt for retry functionality
      const attemptData = {
        generationId: response.generationId,
        questions: response.questions,
        userAnswers: {},
        currentQuestionIndex: 0,
        isSubmitted: false,
      };
      
      localStorage.setItem(LOCAL_STORAGE_KEYS.CURRENT_ATTEMPT, JSON.stringify(attemptData));
      
      toast.success(`Generated ${response.totalQuestion} ${QUESTION_TYPES[formData.type]} questions!`);
      navigate('/attempt', { state: { generationData: response } });
    } catch (error: any) {
      const message = error.response?.data?.error || 'Failed to generate questions';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-8">
        <div className="flex justify-center mb-4">
          <div className="bg-blue-100 dark:bg-blue-900 p-3 rounded-full">
            <Brain className="h-8 w-8 text-blue-600 dark:text-blue-400" />
          </div>
        </div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Question Generator
        </h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Generate custom questions on any topic using AI
        </p>
      </div>

      <div className="bg-white dark:bg-gray-800 shadow-sm rounded-lg p-6 md:p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="message" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Topic or Prompt
            </label>
            <textarea
              id="message"
              name="message"
              rows={4}
              value={formData.message}
              onChange={handleChange}
              className={`block w-full px-3 py-3 border ${
                errors.message 
                  ? 'border-red-300 focus:border-red-500 focus:ring-red-500' 
                  : 'border-gray-300 dark:border-gray-600 focus:border-blue-500 focus:ring-blue-500'
              } rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-gray-800 resize-none`}
              placeholder="e.g., Generate questions about photosynthesis for high school biology students"
            />
            {errors.message && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="type" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Question Type
              </label>
              <select
                id="type"
                name="type"
                value={formData.type}
                onChange={handleChange}
                className="block w-full px-3 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:focus:ring-offset-gray-800"
              >
                {Object.entries(QUESTION_TYPES).map(([key, value]) => (
                  <option key={key} value={key}>
                    {value}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="numQuestions" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Number of Questions
              </label>
              <input
                type="number"
                id="numQuestions"
                name="numQuestions"
                min="1"
                max="20"
                value={formData.numQuestions}
                onChange={handleChange}
                className={`block w-full px-3 py-3 border ${
                  errors.numQuestions 
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-500' 
                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500 focus:ring-blue-500'
                } rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-gray-800`}
              />
              {errors.numQuestions && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.numQuestions}</p>
              )}
            </div>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center space-x-2 py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? (
                <LoadingSpinner size="small" className="text-white" />
              ) : (
                <>
                  <Sparkles className="h-5 w-5" />
                  <span>Generate Questions</span>
                </>
              )}
            </button>
          </div>
        </form>

        <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <h3 className="text-sm font-medium text-blue-900 dark:text-blue-200 mb-2">
            💡 Pro Tips for Better Questions:
          </h3>
          <ul className="text-sm text-blue-800 dark:text-blue-300 space-y-1">
            <li>• Be specific about the topic and difficulty level</li>
            <li>• Include context like "for high school students" or "beginner level"</li>
            <li>• Mention specific concepts you want to focus on</li>
            <li>• Start with 3-5 questions to test the quality</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Generator;