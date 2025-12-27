import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { questionService } from '../services/questionService';
import { HistorySession } from '../types';
import { LOCAL_STORAGE_KEYS, QUESTION_TYPES } from '../utils/constants';
import { 
  Calendar, 
  Clock, 
  RotateCcw, 
  Trophy, 
  ChevronLeft, 
  ChevronRight,
  Filter,
  Search,
  Target,
  Award,
  TrendingUp
} from 'lucide-react';
import DifficultyBadge from '../components/DifficultyBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import SkeletonLoader from '../components/SkeletonLoader';
import { toast } from 'react-toastify';

const History: React.FC = () => {
  const [sessions, setSessions] = useState<HistorySession[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalSessions, setTotalSessions] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  
  const navigate = useNavigate();
  const limit = 10;

  const loadHistory = async (page: number = 1) => {
    try {
      setLoading(true);
      const response = await questionService.getHistory(page, limit);
      
      // Debug: Log the response to see the actual data structure
      console.log('History response:', response);
      console.log('First session:', response.history[0]);
      
      setSessions(response.history);
      setCurrentPage(response.currentPage);
      setTotalPages(response.totalPages);
      setTotalSessions(response.totalSessions);
      
      // Cache the history for fast retrieval
      localStorage.setItem(LOCAL_STORAGE_KEYS.CACHED_HISTORY, JSON.stringify(response.history));
    } catch (error: any) {
      const message = error.response?.data?.error || 'Failed to load history';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Try to load from cache first for instant display
    const cachedHistory = localStorage.getItem(LOCAL_STORAGE_KEYS.CACHED_HISTORY);
    if (cachedHistory) {
      try {
        const cached = JSON.parse(cachedHistory);
        setSessions(cached);
        setLoading(false);
      } catch (error) {
        // If cache is corrupted, proceed with API call
      }
    }
    
    loadHistory(1);
  }, []);

  const handleRetry = (session: HistorySession) => {
    const attemptData = {
      generationId: session.generationId,
      questions: session.questionIds,
      userAnswers: {},
      currentQuestionIndex: 0,
      isSubmitted: false,
    };
    
    localStorage.setItem(LOCAL_STORAGE_KEYS.CURRENT_ATTEMPT, JSON.stringify(attemptData));
    navigate('/attempt');
  };

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      loadHistory(page);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getScoreColor = (percentage: number | undefined) => {
    if (percentage === undefined || percentage === null) return 'text-gray-500 dark:text-gray-400';
    if (percentage >= 80) return 'text-green-600 dark:text-green-400';
    if (percentage >= 60) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getScoreBadgeColor = (percentage: number | undefined) => {
    if (percentage === undefined || percentage === null) return 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300';
    if (percentage >= 80) return 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-300';
    if (percentage >= 60) return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-300';
    return 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-300';
  };

  // Helper function to check if session has been attempted
  const hasBeenAttempted = (session: HistorySession) => {
    // Check multiple possible indicators of completion
    return !!(
      session.score || 
      (session.userAnswers && session.userAnswers.length > 0)
    );
  };

  // Helper function to get score percentage safely
  const getScorePercentage = (session: HistorySession) => {
    if (session.score && typeof session.score.percent === 'number') {
      return session.score.percent;
    }
    // Fallback calculation if score.percent is missing but we have correct/total
    if (session.score && session.score.correct !== undefined && session.score.total !== undefined) {
      return Math.round((session.score.correct / session.score.total) * 100);
    }
    return undefined;
  };

  const filteredSessions = sessions.filter(session => {
    const matchesSearch = session.topic.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (session.prompt && session.prompt.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesFilter = filterType === 'all' || session.types.includes(filterType);
    
    return matchesSearch && matchesFilter;
  });

  const sortedSessions = [...filteredSessions].sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        return new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime();
      case 'oldest':
        return new Date(a.generatedAt).getTime() - new Date(b.generatedAt).getTime();
      case 'score':
        const scoreA = getScorePercentage(a) || 0;
        const scoreB = getScorePercentage(b) || 0;
        return scoreB - scoreA;
      default:
        return 0;
    }
  });

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Quiz History
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          View and retry your previous quizzes ({totalSessions} total sessions)
        </p>
      </div>

      {/* Filters and Search */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Search
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by topic..."
                className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Question Type
            </label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Types</option>
              {Object.entries(QUESTION_TYPES).map(([key, value]) => (
                <option key={key} value={key}>{value}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Sort By
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="score">Highest Score</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={() => {
                setSearchTerm('');
                setFilterType('all');
                setSortBy('newest');
              }}
              className="w-full px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* History List */}
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="bg-white dark:bg-gray-800 rounded-lg p-6">
              <SkeletonLoader rows={3} />
            </div>
          ))}
        </div>
      ) : sortedSessions.length === 0 ? (
        <div className="text-center py-12">
          <Target className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No quiz history found
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            {searchTerm || filterType !== 'all' 
              ? 'Try adjusting your search or filter criteria'
              : 'Start by generating your first quiz!'
            }
          </p>
          <button
            onClick={() => navigate('/generator')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Generate Quiz
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {sortedSessions.map((session) => {
            const attempted = hasBeenAttempted(session);
            const scorePercentage = getScorePercentage(session);
            
            // Debug: Log each session to see its structure
            console.log('Session:', session._id, 'Score:', session.score, 'UserAnswers:', session.userAnswers);
            
            return (
              <div
                key={session._id}
                className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {session.topic}
                      </h3>
                      
                      {/* Score Badge */}
                      {attempted ? (
                        <div className="flex items-center space-x-2">
                          <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getScoreBadgeColor(scorePercentage)}`}>
                            <Trophy className="h-4 w-4 mr-1" />
                            {scorePercentage !== undefined ? `${scorePercentage}%` : 'Completed'}
                          </div>
                          {session.score && (
                            <span className="text-sm text-gray-500 dark:text-gray-400">
                              ({session.score.correct || 0}/{session.score.total || session.totalQuestions})
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                          <Clock className="h-4 w-4 mr-1" />
                          Not Attempted
                        </div>
                      )}
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                      {session.types.map((type) => (
                        <span
                          key={type}
                          className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300"
                        >
                          {QUESTION_TYPES[type as keyof typeof QUESTION_TYPES] || type}
                        </span>
                      ))}
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {session.totalQuestions} questions
                      </span>
                    </div>

                    <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400 mb-3">
                      <div className="flex items-center space-x-1">
                        <Calendar className="h-4 w-4" />
                        <span>Generated {formatDate(session.generatedAt)}</span>
                      </div>
                      {session.score && session.score.attemptedAt && (
                        <div className="flex items-center space-x-1">
                          <Award className="h-4 w-4" />
                          <span>Completed {formatDate(session.score.attemptedAt.toString())}</span>
                        </div>
                      )}
                    </div>

                    {/* Difficulty Breakdown */}
                    {session.score && session.score.breakdown && (
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          Performance:
                        </span>
                        {Object.entries(session.score.breakdown).map(([difficulty, stats]) => (
                          stats.total > 0 && (
                            <div key={difficulty} className="flex items-center space-x-2">
                              <DifficultyBadge difficulty={difficulty as any} />
                              <span className="text-sm text-gray-600 dark:text-gray-300">
                                {stats.correct}/{stats.total}
                              </span>
                              <span className={`text-xs font-medium ${getScoreColor(Math.round((stats.correct / stats.total) * 100))}`}>
                                ({Math.round((stats.correct / stats.total) * 100)}%)
                              </span>
                            </div>
                          )
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="ml-4 flex flex-col space-y-2">
                    <button
                      onClick={() => handleRetry(session)}
                      className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>Retry</span>
                    </button>
                    
                    {attempted && scorePercentage !== undefined && (
                      <div className="text-center">
                        <div className={`text-2xl font-bold ${getScoreColor(scorePercentage)}`}>
                          {scorePercentage}%
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          Final Score
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-between">
          <div className="text-sm text-gray-700 dark:text-gray-300">
            Showing {((currentPage - 1) * limit) + 1} to {Math.min(currentPage * limit, totalSessions)} of {totalSessions} results
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            
            <div className="flex space-x-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const page = i + 1;
                return (
                  <button
                    key={page}
                    onClick={() => handlePageChange(page)}
                    className={`px-3 py-1 text-sm rounded ${
                      page === currentPage
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    {page}
                  </button>
                );
              })}
            </div>
            
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default History;