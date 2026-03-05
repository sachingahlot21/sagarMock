import { useState, useEffect } from 'react';
import { ImageWithFallback } from './components/ImageWithFallback';
import sup2 from '../src/assets/sup2.jpeg'
import sup18 from '../src/assets/sup18.jpeg'

type QuestionStatus = 'not-visited' | 'not-answered' | 'answered' | 'marked' | 'answered-marked';

interface Question {
  id: number;
  part: 'A' | 'B' | 'C' | 'D';
  question: string;
  options: string[];
  selectedOption: number | null;
  isMarked: boolean;
  status: QuestionStatus;
}

export default function App() {
  const [currentPart, setCurrentPart] = useState<'A' | 'B' | 'C' | 'D'>('A');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60 * 60); // 60 minutes in seconds
  const [questions, setQuestions] = useState<Question[]>(() => 
    generateQuestions()
  );

  // Timer countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 0) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  function generateQuestions(): Question[] {
    const parts: ('A' | 'B' | 'C' | 'D')[] = ['A', 'B', 'C', 'D'];
    const allQuestions: Question[] = [];

    parts.forEach((part, partIndex) => {
      for (let i = 0; i < 25; i++) {
        const questionNum = partIndex * 25 + i + 1;
        allQuestions.push({
          id: questionNum,
          part,
          question: `Question ${questionNum}: What is the correct answer for this sample question in Part ${part}? This is a mock question for testing purposes.`,
          options: [
            `Option A for question: ${questionNum}`,
            `Option B for question ${questionNum}`,
            `Option C for question ${questionNum}`,
            `Option D for question ${questionNum}`,
          ],
          selectedOption: null,
          isMarked: false,
          status: 'not-visited',
        });
      }
    });

    return allQuestions;
  }

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getCurrentPartQuestions = () => {
    return questions.filter(q => q.part === currentPart);
  };

  const currentQuestion = getCurrentPartQuestions()[currentQuestionIndex];

  const handleOptionSelect = (optionIndex: number) => {
    setQuestions(prev => prev.map(q => {
      if (q.id === currentQuestion.id) {
        const newStatus: QuestionStatus = q.isMarked ? 'answered-marked' : 'answered';
        return {
          ...q,
          selectedOption: optionIndex,
          status: newStatus
        };
      }
      return q;
    }));
  };

  const handleMarkForReview = () => {
    setQuestions(prev => prev.map(q => {
      if (q.id === currentQuestion.id) {
        const newMarked = !q.isMarked;
        let newStatus: QuestionStatus;
        if (newMarked) {
          newStatus = q.selectedOption !== null ? 'answered-marked' : 'marked';
        } else {
          newStatus = q.selectedOption !== null ? 'answered' : 'not-answered';
        }
        return {
          ...q,
          isMarked: newMarked,
          status: newStatus
        };
      }
      return q;
    }));
  };

  const handleClearResponse = () => {
    setQuestions(prev => prev.map(q => {
      if (q.id === currentQuestion.id) {
        const newStatus: QuestionStatus = q.isMarked ? 'marked' : 'not-answered';
        return {
          ...q,
          selectedOption: null,
          status: newStatus
        };
      }
      return q;
    }));
  };

  const handleQuestionClick = (questionIndex: number) => {
    const partQuestions = getCurrentPartQuestions();
    const question = partQuestions[currentQuestionIndex];
    
    // Mark current question as not-answered if not visited and no option selected
    if (question.status === 'not-visited' && question.selectedOption === null && !question.isMarked) {
      setQuestions(prev => prev.map(q => {
        if (q.id === question.id) {
          return { ...q, status: 'not-answered' };
        }
        return q;
      }));
    }

    setCurrentQuestionIndex(questionIndex);
  };

  const handleNext = () => {
    const partQuestions = getCurrentPartQuestions();
    const question = partQuestions[currentQuestionIndex];
    
    // Update status if not visited
    if (question.status === 'not-visited' && question.selectedOption === null && !question.isMarked) {
      setQuestions(prev => prev.map(q => {
        if (q.id === question.id) {
          return { ...q, status: 'not-answered' };
        }
        return q;
      }));
    }

    if (currentQuestionIndex < partQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handleSaveAndNext = () => {
    handleNext();
  };

  const getQuestionStatusColor = (status: QuestionStatus) => {
    switch (status) {
      case 'not-visited':
        return 'bg-gray-300 text-gray-800';
      case 'not-answered':
        return 'bg-red-500 text-white';
      case 'answered':
        return 'bg-green-500 text-white';
      case 'marked':
        return 'bg-purple-500 text-white';
      case 'answered-marked':
        return 'bg-blue-500 text-white';
      default:
        return 'bg-gray-300 text-gray-800';
    }
  };

  const getStatusCounts = () => {
    const partQuestions = getCurrentPartQuestions();
    return {
      answered: partQuestions.filter(q => q.status === 'answered' || q.status === 'answered-marked').length,
      notAnswered: partQuestions.filter(q => q.status === 'not-answered').length,
      marked: partQuestions.filter(q => q.status === 'marked' || q.status === 'answered-marked').length,
      notVisited: partQuestions.filter(q => q.status === 'not-visited').length,
    };
  };

  const statusCounts = getStatusCounts();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 via-blue-600 to-purple-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-5">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Mock Test Platform</h1>
              <p className="text-blue-100 text-sm mt-1">Online Assessment System</p>
            </div>
            <div className="flex items-center gap-8">
              <div className="bg-white/10 backdrop-blur-sm px-6 py-3 rounded-xl border border-white/20">
                <div className="text-xs text-blue-100 mb-1">Time Remaining</div>
                <div className="text-2xl font-bold font-mono tabular-nums">{formatTime(timeLeft)}</div>
              </div>
              <div className="flex gap-3">
                <div className="relative">
                  <ImageWithFallback 
                    src={sup2}
                    alt="User 1"
                    className="w-12 h-12 rounded-full object-cover border-3 border-white shadow-lg ring-4 ring-white/30"
                  />
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white"></div>
                </div>
                <div className="relative">
                  <ImageWithFallback 
                    src={sup18}
                    alt="User 2"
                    className="w-12 h-12 rounded-full object-cover border-3 border-white shadow-lg ring-4 ring-white/30"
                  />
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* User Info */}
      <div className="bg-white/70 backdrop-blur-sm border-b border-gray-200/50 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex gap-8 items-center">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <span className="text-gray-600 text-sm">Candidate Name:</span>
              <span className="font-semibold text-gray-900">John Doe</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
              </svg>
              <span className="text-gray-600 text-sm">Roll Number:</span>
              <span className="font-semibold text-gray-900">2024001</span>
            </div>
            <div className="ml-auto flex items-center gap-2 bg-indigo-50 px-4 py-2 rounded-lg">
              <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span className="text-sm text-indigo-900">Total: 100 Questions</span>
            </div>
          </div>
        </div>
      </div>

      {/* Parts and Timer */}
      <div className="bg-white/50 backdrop-blur-sm border-b border-gray-200/50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex gap-3">
              {(['A', 'B', 'C', 'D'] as const).map((part) => (
                <button
                  key={part}
                  onClick={() => {
                    setCurrentPart(part);
                    setCurrentQuestionIndex(0);
                  }}
                  className={`relative px-8 py-3 rounded-xl font-semibold transition-all duration-300 ${
                    currentPart === part
                      ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-lg shadow-indigo-500/50 scale-105'
                      : 'bg-white text-gray-700 hover:bg-gray-50 shadow-md hover:shadow-lg hover:scale-105'
                  }`}
                >
                  <span className="relative z-10">Part {part}</span>
                  {currentPart === part && (
                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-400 to-blue-400 rounded-xl blur opacity-50"></div>
                  )}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3 bg-gradient-to-r from-amber-50 to-orange-50 px-6 py-3 rounded-xl border border-amber-200/50 shadow-md">
              <svg className="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>
                <div className="text-xs text-amber-700">Time Remaining</div>
                <div className={`text-xl font-bold font-mono tabular-nums ${timeLeft < 300 ? 'text-red-600' : 'text-amber-900'}`}>
                  {formatTime(timeLeft)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Question Section */}
          <div className="lg:col-span-2">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 overflow-hidden">
              {/* Question Header */}
              <div className="bg-gradient-to-r from-indigo-50 to-blue-50 px-6 py-4 border-b border-indigo-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="bg-indigo-600 text-white w-10 h-10 rounded-lg flex items-center justify-center font-bold shadow-lg">
                      {currentQuestionIndex + 1}
                    </div>
                    <div>
                      <div className="text-sm text-indigo-600 font-semibold">Part {currentPart}</div>
                      <div className="text-xs text-gray-600">Question {currentQuestionIndex + 1} of 25</div>
                    </div>
                  </div>
                  {currentQuestion.isMarked && (
                    <div className="flex items-center gap-2 bg-purple-100 px-3 py-1 rounded-full">
                      <svg className="w-4 h-4 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v14l-5-2.5L5 18V4z" />
                      </svg>
                      <span className="text-sm font-semibold text-purple-600">Marked</span>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Question Content */}
              <div className="p-8">
                <div className="mb-8">
                  <p className="text-lg text-gray-800 leading-relaxed">{currentQuestion.question}</p>
                </div>

                <div className="space-y-3 mb-8">
                  {currentQuestion.options.map((option, index) => (
                    <label
                      key={index}
                      className={`group flex items-start gap-4 p-4 rounded-xl cursor-pointer transition-all duration-200 ${
                        currentQuestion.selectedOption === index
                          ? 'bg-gradient-to-r from-indigo-50 to-blue-50 border-2 border-indigo-400 shadow-md scale-[1.02]'
                          : 'bg-gray-50 border-2 border-gray-200 hover:border-indigo-200 hover:bg-indigo-50/30 hover:shadow-md'
                      }`}
                    >
                      <div className={`flex-shrink-0 w-6 h-6 rounded-full border-2 mt-0.5 flex items-center justify-center transition-all ${
                        currentQuestion.selectedOption === index
                          ? 'border-indigo-600 bg-indigo-600'
                          : 'border-gray-400 group-hover:border-indigo-400'
                      }`}>
                        {currentQuestion.selectedOption === index && (
                          <div className="w-2 h-2 bg-white rounded-full"></div>
                        )}
                      </div>
                      <input
                        type="radio"
                        name="option"
                        checked={currentQuestion.selectedOption === index}
                        onChange={() => handleOptionSelect(index)}
                        className="hidden"
                      />
                      <span className={`flex-1 ${currentQuestion.selectedOption === index ? 'text-gray-900 font-medium' : 'text-gray-700'}`}>
                        {option}
                      </span>
                    </label>
                  ))}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 flex-wrap pt-4 border-t border-gray-200">
                  <button
                    onClick={handleMarkForReview}
                    className={`group flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold transition-all duration-200 ${
                      currentQuestion.isMarked
                        ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/50 hover:shadow-xl'
                        : 'bg-purple-50 text-purple-700 hover:bg-purple-100 shadow-md hover:shadow-lg'
                    }`}
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v14l-5-2.5L5 18V4z" />
                    </svg>
                    {currentQuestion.isMarked ? 'Unmark Review' : 'Mark for Review'}
                  </button>
                  <button
                    onClick={handleClearResponse}
                    className="flex items-center gap-2 px-5 py-2.5 bg-white text-gray-700 rounded-xl hover:bg-gray-50 transition-all duration-200 font-semibold shadow-md hover:shadow-lg border border-gray-200"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    Clear Response
                  </button>
                  <button
                    onClick={handleSaveAndNext}
                    className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all duration-200 font-semibold shadow-lg shadow-green-500/50 hover:shadow-xl ml-auto"
                  >
                    Save & Next
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Question Numbers Panel */}
          <div className="lg:col-span-1">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 overflow-hidden sticky top-6">
              {/* Panel Header */}
              <div className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white px-6 py-4">
                <h3 className="font-bold text-lg">Part {currentPart} Overview</h3>
                <p className="text-blue-100 text-sm mt-1">Select a question to navigate</p>
              </div>
              
              {/* Question Grid */}
              <div className="p-6">
                <div className="grid grid-cols-5 gap-2 mb-6">
                  {getCurrentPartQuestions().map((question, index) => (
                    <button
                      key={question.id}
                      onClick={() => handleQuestionClick(index)}
                      className={`relative w-full aspect-square rounded-lg flex items-center justify-center font-bold text-sm transition-all duration-200 ${
                        getQuestionStatusColor(question.status)
                      } ${
                        index === currentQuestionIndex
                          ? 'ring-4 ring-indigo-400 ring-offset-2 scale-110 shadow-lg'
                          : 'hover:scale-105 shadow-md hover:shadow-lg'
                      }`}
                    >
                      {index + 1}
                      {question.isMarked && (
                        <div className="absolute -top-1 -right-1">
                          <svg className="w-4 h-4 text-yellow-400 drop-shadow-lg" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                        </div>
                      )}
                    </button>
                  ))}
                </div>

                {/* Statistics */}
                <div className="bg-gradient-to-br from-gray-50 to-slate-50 rounded-xl p-4 mb-6 border border-gray-200">
                  <div className="text-sm font-semibold text-gray-700 mb-3">Progress Statistics</div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">{statusCounts.answered}</div>
                      <div className="text-xs text-gray-600">Answered</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-red-600">{statusCounts.notAnswered}</div>
                      <div className="text-xs text-gray-600">Not Answered</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-600">{statusCounts.marked}</div>
                      <div className="text-xs text-gray-600">Marked</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-gray-600">{statusCounts.notVisited}</div>
                      <div className="text-xs text-gray-600">Not Visited</div>
                    </div>
                  </div>
                </div>

                {/* Legend */}
                <div className="space-y-2.5 text-sm mb-6">
                  <div className="text-xs font-semibold text-gray-600 mb-2">COLOR LEGEND</div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-green-500 shadow-md flex-shrink-0"></div>
                    <span className="text-gray-700">Answered</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-red-500 shadow-md flex-shrink-0"></div>
                    <span className="text-gray-700">Not Answered</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-purple-500 shadow-md flex-shrink-0"></div>
                    <span className="text-gray-700">Marked for Review</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gray-300 shadow-md flex-shrink-0"></div>
                    <span className="text-gray-700">Not Visited</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-500 shadow-md flex-shrink-0"></div>
                    <span className="text-gray-700">Answered & Marked</span>
                  </div>
                </div>

                {/* Submit Button */}
                <button className="w-full px-6 py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all duration-200 font-bold shadow-lg shadow-green-500/50 hover:shadow-xl flex items-center justify-center gap-2 group">
                  <svg className="w-5 h-5 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Submit Test
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}