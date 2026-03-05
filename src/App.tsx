import { useState, useEffect, useRef } from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────
type Part = 'A' | 'B' | 'C' | 'D';

type QuestionStatus =
  | 'not-visited'
  | 'not-answered'
  | 'answered'
  | 'marked'
  | 'answered-marked';

interface MasterQuestion {
  id: number;
  part: Part;
  question: string;
  options: string[];
  correctOption: number;
  isCustom: boolean;
}

interface SessionQuestion {
  id: number;
  part: Part;
  selectedOption: number | null;
  isMarked: boolean;
  status: QuestionStatus;
}

interface User {
  name: string;
  rollNo: string;
  image: string | null;
}

interface EditData {
  question: string;
  options: string[];
  correctOption: number;
}

// ─── Constants ────────────────────────────────────────────────────────────────
const PARTS: Part[] = ['A', 'B', 'C', 'D'];

// ─── LocalStorage Helpers ─────────────────────────────────────────────────────
const LS = {
  get: (key: string, fallback: unknown): unknown => {
    try {
      const v = localStorage.getItem(key);
      return v ? JSON.parse(v) : fallback;
    } catch {
      return fallback;
    }
  },
  set: (key: string, val: unknown): void => {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {}
  },
};

// ─── Default Data ─────────────────────────────────────────────────────────────
function buildDefaultQuestions(): MasterQuestion[] {
  return Array.from({ length: 100 }, (_, i) => {
    const partIdx = Math.floor(i / 25);
    const part = PARTS[partIdx];
    const qNum = i + 1;
    return {
      id: qNum,
      part,
      question: `Question ${qNum}: What is the correct answer for this sample question in Part ${part}? This is a mock question for testing purposes.`,
      options: [
        `Option A for question ${qNum}`,
        `Option B for question ${qNum}`,
        `Option C for question ${qNum}`,
        `Option D for question ${qNum}`,
      ],
      correctOption: Math.floor(Math.random() * 4),
      isCustom: false,
    };
  });
}

const DEFAULT_USER: User = { name: 'John Doe', rollNo: '2024001', image: null };

// ─── Settings Modal ───────────────────────────────────────────────────────────
interface SettingsModalProps {
  user: User;
  questions: MasterQuestion[];
  onSave: (user: User, questions: MasterQuestion[]) => void;
  onClose: () => void;
}

function SettingsModal({ user, questions, onSave, onClose }: SettingsModalProps) {
  const [tab, setTab] = useState<string>('profile');
  const [localUser, setLocalUser] = useState<User>({ ...user });
  const [localQuestions, setLocalQuestions] = useState<MasterQuestion[]>(
    questions.map(q => ({ ...q, options: [...q.options] }))
  );
  const [filterPart, setFilterPart] = useState<Part>('A');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editData, setEditData] = useState<EditData | null>(null);
  const [replaceId, setReplaceId] = useState<number | null>(null);
  const [replaceData, setReplaceData] = useState<EditData | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const filteredQs = localQuestions.filter(q => q.part === filterPart);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result;
      if (typeof result === 'string') {
        setLocalUser(u => ({ ...u, image: result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const startEdit = (q: MasterQuestion) => {
    setReplaceId(null);
    setReplaceData(null);
    setEditingId(q.id);
    setEditData({ question: q.question, options: [...q.options], correctOption: q.correctOption });
  };

  const saveEdit = () => {
    if (!editData) return;
    if (!editData.question.trim() || editData.options.some(o => !o.trim())) {
      alert('Please fill in all fields.');
      return;
    }
    setLocalQuestions(prev =>
      prev.map(q => (q.id === editingId ? { ...q, ...editData, isCustom: true } : q))
    );
    setEditingId(null);
    setEditData(null);
  };

  const startReplace = (q: MasterQuestion) => {
    setEditingId(null);
    setEditData(null);
    setReplaceId(q.id);
    setReplaceData({ question: '', options: ['', '', '', ''], correctOption: 0 });
  };

  const saveReplace = () => {
    if (!replaceData) return;
    if (!replaceData.question.trim() || replaceData.options.some(o => !o.trim())) {
      alert('Please fill in all fields.');
      return;
    }
    setLocalQuestions(prev =>
      prev.map(q => (q.id === replaceId ? { ...q, ...replaceData, isCustom: true } : q))
    );
    setReplaceId(null);
    setReplaceData(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">

        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-indigo-600 via-blue-600 to-purple-600 text-white flex-shrink-0">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="3" strokeWidth={2} />
              <path strokeWidth={2} d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
            </svg>
            <span className="font-bold text-lg">Settings</span>
          </div>
          <button onClick={onClose} className="text-white/70 hover:text-white transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 flex-shrink-0 bg-white">
          {(['profile', 'questions'] as const).map((key) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`px-6 py-3 font-semibold text-sm transition-all border-b-2 ${
                tab === key
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {key === 'profile' ? 'Profile' : 'Manage Questions'}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="overflow-y-auto flex-1 p-6">

          {/* Profile Tab */}
          {tab === 'profile' && (
            <div className="max-w-sm mx-auto space-y-5">
              <div className="flex flex-col items-center gap-3">
                <div className="relative">
                  {localUser.image ? (
                    <img
                      src={localUser.image}
                      alt="avatar"
                      className="w-24 h-24 rounded-full object-cover border-4 border-indigo-200 shadow-lg"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-3xl font-bold shadow-lg">
                      {localUser.name?.[0]?.toUpperCase() || '?'}
                    </div>
                  )}
                  <button
                    onClick={() => fileRef.current?.click()}
                    className="absolute bottom-0 right-0 w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center shadow-md hover:bg-indigo-700 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                    </svg>
                  </button>
                </div>
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                {localUser.image && (
                  <button
                    onClick={() => setLocalUser(u => ({ ...u, image: null }))}
                    className="text-xs text-red-500 hover:text-red-700 font-medium"
                  >
                    Remove photo
                  </button>
                )}
              </div>

              {(['name', 'rollNo'] as const).map((field) => (
                <div key={field}>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    {field === 'name' ? 'Full Name' : 'Roll Number'}
                  </label>
                  <input
                    type="text"
                    value={localUser[field]}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setLocalUser(u => ({ ...u, [field]: e.target.value }))
                    }
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
                  />
                </div>
              ))}
            </div>
          )}

          {/* Questions Tab */}
          {tab === 'questions' && (
            <div>
              {/* Part Filter */}
              <div className="flex gap-2 mb-4">
                {PARTS.map(p => (
                  <button
                    key={p}
                    onClick={() => { setFilterPart(p); setEditingId(null); setReplaceId(null); }}
                    className={`relative px-5 py-2 rounded-xl font-semibold text-sm transition-all duration-300 ${
                      filterPart === p
                        ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-lg shadow-indigo-500/50 scale-105'
                        : 'bg-white text-gray-700 hover:bg-gray-50 shadow-md hover:shadow-lg hover:scale-105'
                    }`}
                  >
                    Part {p}
                    <span className={`ml-1.5 text-xs ${filterPart === p ? 'text-indigo-200' : 'text-gray-400'}`}>
                      ({localQuestions.filter(q => q.part === p).length}/25)
                    </span>
                  </button>
                ))}
              </div>

              {/* Edit Form */}
              {editingId !== null && editData !== null && (
                <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-5 mb-4 shadow-md space-y-3">
                  <p className="text-sm font-bold text-amber-800">✏️ Edit Question</p>
                  <textarea
                    value={editData.question}
                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                      setEditData(d => d ? { ...d, question: e.target.value } : d)
                    }
                    className="w-full px-4 py-3 border border-amber-300 rounded-xl text-sm resize-none h-20 focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white"
                    placeholder="Question text..."
                  />
                  <div className="space-y-2">
                    {editData.options.map((opt, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <button
                          onClick={() => setEditData(d => d ? { ...d, correctOption: i } : d)}
                          className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                            editData.correctOption === i
                              ? 'border-green-500 bg-green-500'
                              : 'border-gray-400 hover:border-indigo-400'
                          }`}
                        >
                          {editData.correctOption === i && <div className="w-2 h-2 bg-white rounded-full" />}
                        </button>
                        <input
                          value={opt}
                          placeholder={`Option ${['A', 'B', 'C', 'D'][i]}`}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                            const o = [...editData.options];
                            o[i] = e.target.value;
                            setEditData(d => d ? { ...d, options: o } : d);
                          }}
                          className="flex-1 px-4 py-2 border border-amber-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white"
                        />
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-amber-600">● Click the circle to mark the correct answer</p>
                  <div className="flex gap-2 pt-1">
                    <button onClick={saveEdit} className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl text-sm font-semibold hover:from-amber-600 hover:to-orange-600 shadow-md transition-all">Save</button>
                    <button onClick={() => { setEditingId(null); setEditData(null); }} className="px-5 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-all">Cancel</button>
                  </div>
                </div>
              )}

              {/* Replace Form */}
              {replaceId !== null && replaceData !== null && (
                <div className="bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-200 rounded-2xl p-5 mb-4 shadow-md space-y-3">
                  <p className="text-sm font-bold text-indigo-800">
                    🔄 Replace Question — Part {localQuestions.find(q => q.id === replaceId)?.part}
                  </p>
                  <textarea
                    value={replaceData.question}
                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                      setReplaceData(d => d ? { ...d, question: e.target.value } : d)
                    }
                    className="w-full px-4 py-3 border border-indigo-300 rounded-xl text-sm resize-none h-20 focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white"
                    placeholder="Enter new question text..."
                  />
                  <div className="space-y-2">
                    {replaceData.options.map((opt, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <button
                          onClick={() => setReplaceData(d => d ? { ...d, correctOption: i } : d)}
                          className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                            replaceData.correctOption === i
                              ? 'border-green-500 bg-green-500'
                              : 'border-gray-400 hover:border-indigo-400'
                          }`}
                        >
                          {replaceData.correctOption === i && <div className="w-2 h-2 bg-white rounded-full" />}
                        </button>
                        <input
                          value={opt}
                          placeholder={`Option ${['A', 'B', 'C', 'D'][i]}`}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                            const o = [...replaceData.options];
                            o[i] = e.target.value;
                            setReplaceData(d => d ? { ...d, options: o } : d);
                          }}
                          className="flex-1 px-4 py-2 border border-indigo-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white"
                        />
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-indigo-600">● Click the circle to mark the correct answer</p>
                  <div className="flex gap-2 pt-1">
                    <button onClick={saveReplace} className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-blue-600 text-white rounded-xl text-sm font-semibold hover:from-indigo-700 hover:to-blue-700 shadow-md transition-all">Save</button>
                    <button onClick={() => { setReplaceId(null); setReplaceData(null); }} className="px-5 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-all">Cancel</button>
                  </div>
                </div>
              )}

              {/* Questions List */}
              <div className="space-y-2">
                {filteredQs.map((q, idx) => (
                  <div
                    key={q.id}
                    className={`flex items-start gap-3 p-4 rounded-2xl border shadow-sm transition-all hover:shadow-md ${
                      q.isCustom
                        ? 'bg-gradient-to-r from-indigo-50 to-blue-50 border-indigo-200'
                        : 'bg-white border-gray-200'
                    }`}
                  >
                    <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-blue-600 text-white flex items-center justify-center text-xs font-bold shadow">
                      {idx + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-700 line-clamp-2">{q.question}</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        {q.isCustom && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-700 border border-blue-200">
                            Custom
                          </span>
                        )}
                        <span className="text-xs text-gray-400">
                          Correct: {['A', 'B', 'C', 'D'][q.correctOption]}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-1.5 flex-shrink-0">
                      <button
                        onClick={() => startEdit(q)}
                        className="p-2 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => startReplace(q)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Replace"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50 flex-shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-xl font-semibold text-sm hover:bg-gray-50 shadow-md hover:shadow-lg transition-all"
          >
            Cancel
          </button>
          <button
            onClick={() => { onSave(localUser, localQuestions); onClose(); }}
            className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-blue-600 text-white rounded-xl font-semibold text-sm hover:from-indigo-700 hover:to-blue-700 transition-all shadow-lg shadow-indigo-500/50"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Submit Confirm Modal ─────────────────────────────────────────────────────
interface SubmitModalProps {
  questions: SessionQuestion[];
  onConfirm: () => void;
  onCancel: () => void;
}

function SubmitModal({ questions, onConfirm, onCancel }: SubmitModalProps) {
  const counts = {
    answered: questions.filter(q => q.status === 'answered' || q.status === 'answered-marked').length,
    notAnswered: questions.filter(q => q.status === 'not-answered').length,
    marked: questions.filter(q => q.status === 'marked').length,
    notVisited: questions.filter(q => q.status === 'not-visited').length,
  };

  const rows: [string, number, string, string, string][] = [
    ['Answered',         counts.answered,    'text-green-600',  'from-green-50 to-emerald-50',  'border-green-200'],
    ['Not Answered',     counts.notAnswered,  'text-red-500',    'from-red-50 to-rose-50',        'border-red-200'],
    ['Marked for Review',counts.marked,       'text-purple-600', 'from-purple-50 to-pink-50',     'border-purple-200'],
    ['Not Visited',      counts.notVisited,   'text-gray-500',   'from-gray-50 to-slate-50',      'border-gray-200'],
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
        <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-5">
          <h2 className="font-bold text-xl">Submit Test</h2>
          <p className="text-green-100 text-sm mt-1">Review your progress before submitting</p>
        </div>
        <div className="p-6 space-y-3">
          {rows.map(([label, val, textC, bg, border]) => (
            <div key={label} className={`flex items-center justify-between px-4 py-3 rounded-xl bg-gradient-to-r ${bg} border ${border}`}>
              <span className="text-sm font-medium text-gray-700">{label}</span>
              <span className={`text-xl font-bold ${textC}`}>{val}</span>
            </div>
          ))}
        </div>
        <div className="flex gap-3 px-6 pb-6">
          <button
            onClick={onCancel}
            className="flex-1 py-3 bg-white border border-gray-300 text-gray-700 rounded-xl font-semibold text-sm hover:bg-gray-50 shadow-md hover:shadow-lg transition-all"
          >
            Go Back
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-semibold text-sm hover:from-green-700 hover:to-emerald-700 transition-all shadow-lg shadow-green-500/50"
          >
            Submit Now
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Results Screen ───────────────────────────────────────────────────────────
interface ResultsScreenProps {
  masterQuestions: MasterQuestion[];
  sessionQuestions: SessionQuestion[];
  user: User;
  onRetake: () => void;
}

function ResultsScreen({ masterQuestions, sessionQuestions, user, onRetake }: ResultsScreenProps) {
  const [showWrong, setShowWrong] = useState<boolean>(false);
  const [filterPart, setFilterPart] = useState<Part | 'all'>('all');

  const total = masterQuestions.length;
  const attempted = sessionQuestions.filter(q => q.selectedOption !== null);
  const correct = attempted.filter(q => {
    const master = masterQuestions.find(m => m.id === q.id);
    return master && q.selectedOption === master.correctOption;
  });
  const incorrect = attempted.filter(q => {
    const master = masterQuestions.find(m => m.id === q.id);
    return master && q.selectedOption !== master.correctOption;
  });
  const unattempted = total - attempted.length;
  const percentage = Math.round((correct.length / total) * 100);

  const gradeInfo =
    percentage >= 80 ? { label: 'Excellent!',        headerGrad: 'from-green-600 to-emerald-600' } :
    percentage >= 60 ? { label: 'Good Job!',          headerGrad: 'from-indigo-600 via-blue-600 to-purple-600' } :
    percentage >= 40 ? { label: 'Keep Practicing',    headerGrad: 'from-amber-500 to-orange-500' } :
                       { label: 'Needs Improvement',  headerGrad: 'from-red-500 to-rose-600' };

  const partStats = PARTS.map(part => {
    const pqs = masterQuestions.filter(q => q.part === part);
    const pSession = sessionQuestions.filter(q => pqs.some(m => m.id === q.id));
    const pAttempted = pSession.filter(q => q.selectedOption !== null);
    const pCorrect = pAttempted.filter(q => {
      const m = masterQuestions.find(m => m.id === q.id);
      return m && q.selectedOption === m.correctOption;
    });
    return {
      part,
      total: pqs.length,
      correct: pCorrect.length,
      incorrect: pAttempted.length - pCorrect.length,
      unattempted: pqs.length - pAttempted.length,
      pct: Math.round((pCorrect.length / pqs.length) * 100),
    };
  });

  interface WrongQuestion extends MasterQuestion {
    selectedOption: number | null;
  }

  const wrongList: WrongQuestion[] = incorrect
    .map(q => {
      const master = masterQuestions.find(m => m.id === q.id);
      if (!master) return null;
      return { ...master, selectedOption: q.selectedOption };
    })
    .filter((q): q is WrongQuestion => q !== null)
    .filter(q => filterPart === 'all' || q.part === filterPart);

  const scoreRows: [string, string | number, string, string, string][] = [
    ['Correct',     correct.length,    'text-green-600',  'from-green-50 to-emerald-50',  'border-green-200'],
    ['Incorrect',   incorrect.length,  'text-red-500',    'from-red-50 to-rose-50',        'border-red-200'],
    ['Unattempted', unattempted,       'text-gray-500',   'from-gray-50 to-slate-50',      'border-gray-200'],
    ['Score',       `${percentage}%`,  'text-indigo-600', 'from-indigo-50 to-blue-50',     'border-indigo-200'],
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <div className={`bg-gradient-to-r ${gradeInfo.headerGrad} text-white shadow-lg`}>
        <div className="max-w-7xl mx-auto px-6 py-5">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Test Results</h1>
              <p className="text-blue-100 text-sm mt-1">{gradeInfo.label} — {user.name} | Roll: {user.rollNo}</p>
            </div>
            <button
              onClick={onRetake}
              className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-6 py-3 rounded-xl border border-white/20 font-semibold hover:bg-white/20 transition-all"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Retake Test
            </button>
          </div>
        </div>
      </div>

      {/* User Info Bar */}
      <div className="bg-white/70 backdrop-blur-sm border-b border-gray-200/50 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex gap-8 items-center">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <span className="text-gray-600 text-sm">Candidate Name:</span>
              <span className="font-semibold text-gray-900">{user.name}</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
              </svg>
              <span className="text-gray-600 text-sm">Roll Number:</span>
              <span className="font-semibold text-gray-900">{user.rollNo}</span>
            </div>
            <div className="ml-auto flex items-center gap-2 bg-indigo-50 px-4 py-2 rounded-lg">
              <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-sm text-indigo-900 font-medium">
                Score: {correct.length} / {total} ({percentage}%)
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Left: Score + Section stats */}
          <div className="lg:col-span-2 space-y-6">
            {/* Score cards */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 overflow-hidden">
              <div className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white px-6 py-4">
                <h3 className="font-bold text-lg">Overall Result</h3>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-2 gap-4 mb-6">
                  {scoreRows.map(([label, val, textC, bg, border]) => (
                    <div key={label} className={`bg-gradient-to-br ${bg} border ${border} rounded-xl p-4 text-center shadow-sm`}>
                      <div className={`text-3xl font-black ${textC}`}>{val}</div>
                      <div className="text-sm text-gray-600 mt-1">{label}</div>
                    </div>
                  ))}
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-semibold text-gray-700">Total Score Progress</span>
                    <span className="text-sm font-bold text-indigo-600">{correct.length} / {total}</span>
                  </div>
                  <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full bg-gradient-to-r ${gradeInfo.headerGrad} rounded-full transition-all duration-1000`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Section-wise */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 overflow-hidden">
              <div className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white px-6 py-4">
                <h3 className="font-bold text-lg">Section-wise Performance</h3>
                <p className="text-blue-100 text-sm mt-1">Breakdown by Part</p>
              </div>
              <div className="divide-y divide-gray-100">
                {partStats.map(ps => (
                  <div key={ps.part} className="px-6 py-4 flex items-center gap-4">
                    <div className="flex-shrink-0">
                      <div className="relative px-5 py-3 rounded-xl font-semibold bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-lg shadow-indigo-500/50">
                        <span className="relative z-10">Part {ps.part}</span>
                        <div className="absolute inset-0 bg-gradient-to-r from-indigo-400 to-blue-400 rounded-xl blur opacity-50"></div>
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex gap-4 text-xs">
                          <span className="text-green-600 font-semibold">✓ {ps.correct} correct</span>
                          <span className="text-red-500 font-semibold">✗ {ps.incorrect} incorrect</span>
                          <span className="text-gray-400">– {ps.unattempted} skipped</span>
                        </div>
                        <span className="text-sm font-bold text-indigo-600">{ps.pct}%</span>
                      </div>
                      <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-indigo-500 to-blue-500 rounded-full transition-all duration-700"
                          style={{ width: `${ps.pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Wrong answers panel */}
          <div className="lg:col-span-1">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 overflow-hidden sticky top-6">
              <div className="bg-gradient-to-r from-red-500 to-rose-500 text-white px-6 py-4">
                <h3 className="font-bold text-lg">Wrong Answers</h3>
                <p className="text-red-100 text-sm mt-1">{incorrect.length} questions to review</p>
              </div>
              <div className="p-4">
                {/* Part filter */}
                <div className="flex gap-2 flex-wrap mb-4">
                  {(['all', ...PARTS] as const).map(val => (
                    <button
                      key={val}
                      onClick={() => setFilterPart(val)}
                      className={`relative px-4 py-2 rounded-xl font-semibold text-sm transition-all duration-300 ${
                        filterPart === val
                          ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-lg shadow-indigo-500/50 scale-105'
                          : 'bg-white text-gray-700 hover:bg-gray-50 shadow-md hover:shadow-lg hover:scale-105'
                      }`}
                    >
                      {val === 'all' ? 'All' : `Part ${val}`}
                      {filterPart === val && (
                        <div className="absolute inset-0 bg-gradient-to-r from-indigo-400 to-blue-400 rounded-xl blur opacity-50"></div>
                      )}
                    </button>
                  ))}
                </div>

                {/* Toggle list */}
                <button
                  onClick={() => setShowWrong(!showWrong)}
                  className="w-full px-5 py-3 bg-gradient-to-r from-red-500 to-rose-500 text-white rounded-xl font-bold hover:from-red-600 hover:to-rose-600 transition-all duration-200 shadow-lg shadow-red-500/50 hover:shadow-xl flex items-center justify-center gap-2 mb-4"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={showWrong ? 'M5 15l7-7 7 7' : 'M19 9l-7 7-7-7'} />
                  </svg>
                  {showWrong ? 'Hide List' : 'Show Wrong Answers'}
                </button>

                {/* Wrong answers list */}
                {showWrong && (
                  <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                    {wrongList.length === 0 && (
                      <p className="text-center text-gray-400 py-6 text-sm">No wrong answers here 🎉</p>
                    )}
                    {wrongList.map((q, i) => (
                      <div key={q.id} className="border border-red-200 rounded-xl overflow-hidden shadow-sm">
                        <div className="bg-gradient-to-r from-red-50 to-rose-50 px-4 py-2 flex items-center gap-2">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-700 border border-amber-200">
                            Part {q.part}
                          </span>
                          <span className="text-sm font-semibold text-red-700">Q{i + 1}</span>
                        </div>
                        <div className="p-3">
                          <p className="text-gray-800 text-xs leading-relaxed mb-2">{q.question}</p>
                          <div className="space-y-1">
                            {q.options.map((opt, oi) => (
                              <div
                                key={oi}
                                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs ${
                                  oi === q.correctOption
                                    ? 'bg-green-50 border border-green-300 text-green-800 font-semibold'
                                    : oi === q.selectedOption
                                    ? 'bg-red-50 border border-red-300 text-red-700'
                                    : 'bg-gray-50 border border-gray-200 text-gray-600'
                                }`}
                              >
                                <div
                                  className={`flex-shrink-0 w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                                    oi === q.correctOption
                                      ? 'border-green-500 bg-green-500'
                                      : oi === q.selectedOption
                                      ? 'border-red-400 bg-red-400'
                                      : 'border-gray-400'
                                  }`}
                                >
                                  {(oi === q.correctOption || oi === q.selectedOption) && (
                                    <div className="w-1 h-1 bg-white rounded-full" />
                                  )}
                                </div>
                                <span className="flex-1">{opt}</span>
                                {oi === q.correctOption && <span className="text-green-600 font-bold">✓</span>}
                                {oi === q.selectedOption && oi !== q.correctOption && <span className="text-red-500 font-bold">✗</span>}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState<User>(
    () => (LS.get('mtp_user', DEFAULT_USER) as User)
  );
  const [masterQuestions, setMasterQuestions] = useState<MasterQuestion[]>(
    () => (LS.get('mtp_questions', null) as MasterQuestion[] | null) ?? buildDefaultQuestions()
  );
  const [currentPart, setCurrentPart] = useState<Part>('A');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(
    () => (LS.get('mtp_time', 60 * 60) as number)
  );
  const [questions, setQuestions] = useState<SessionQuestion[]>(() => {
    const master = (LS.get('mtp_questions', null) as MasterQuestion[] | null) ?? buildDefaultQuestions();
    const saved = LS.get('mtp_session', null) as SessionQuestion[] | null;
    if (saved && saved.length === master.length) return saved;
    return master.map(q => ({
      id: q.id,
      part: q.part,
      selectedOption: null,
      isMarked: false,
      status: 'not-visited' as QuestionStatus,
    }));
  });
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [showSubmit, setShowSubmit] = useState<boolean>(false);
  const [submitted, setSubmitted] = useState<boolean>(
    () => (LS.get('mtp_submitted', false) as boolean)
  );

  useEffect(() => { LS.set('mtp_user', user); }, [user]);
  useEffect(() => { LS.set('mtp_questions', masterQuestions); }, [masterQuestions]);
  useEffect(() => { LS.set('mtp_session', questions); }, [questions]);
  useEffect(() => { LS.set('mtp_time', timeLeft); }, [timeLeft]);
  useEffect(() => { LS.set('mtp_submitted', submitted); }, [submitted]);

  useEffect(() => {
    if (submitted) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 0) { clearInterval(timer); setSubmitted(true); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [submitted]);

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getCurrentPartQuestions = (): MasterQuestion[] =>
    masterQuestions.filter(q => q.part === currentPart);

  const getSessionQ = (id: number): SessionQuestion =>
    questions.find(q => q.id === id) ?? {
      id,
      part: currentPart,
      selectedOption: null,
      isMarked: false,
      status: 'not-visited',
    };

  const currentPartQuestions = getCurrentPartQuestions();
  const currentMasterQ = currentPartQuestions[currentQuestionIndex];
  const currentQ = currentMasterQ
    ? { ...currentMasterQ, ...getSessionQ(currentMasterQ.id) }
    : null;

  const updateQ = (id: number, updates: Partial<SessionQuestion>): void => {
    setQuestions(prev => prev.map(q => (q.id === id ? { ...q, ...updates } : q)));
  };

  const handleOptionSelect = (optionIndex: number): void => {
    if (!currentQ) return;
    const sq = getSessionQ(currentQ.id);
    updateQ(currentQ.id, {
      selectedOption: optionIndex,
      status: sq.isMarked ? 'answered-marked' : 'answered',
    });
  };

  const handleMarkForReview = (): void => {
    if (!currentQ) return;
    const sq = getSessionQ(currentQ.id);
    const newMarked = !sq.isMarked;
    const newStatus: QuestionStatus = newMarked
      ? sq.selectedOption !== null ? 'answered-marked' : 'marked'
      : sq.selectedOption !== null ? 'answered' : 'not-answered';
    updateQ(currentQ.id, { isMarked: newMarked, status: newStatus });
  };

  const handleClearResponse = (): void => {
    if (!currentQ) return;
    const sq = getSessionQ(currentQ.id);
    updateQ(currentQ.id, {
      selectedOption: null,
      status: sq.isMarked ? 'marked' : 'not-answered',
    });
  };

  const markCurrentAsNotAnsweredIfNeeded = (): void => {
    if (!currentQ) return;
    const sq = getSessionQ(currentQ.id);
    if (sq.status === 'not-visited' && sq.selectedOption === null && !sq.isMarked) {
      updateQ(currentQ.id, { status: 'not-answered' });
    }
  };

  const handleQuestionClick = (questionIndex: number): void => {
    markCurrentAsNotAnsweredIfNeeded();
    setCurrentQuestionIndex(questionIndex);
  };

  const handleNext = (): void => {
    markCurrentAsNotAnsweredIfNeeded();
    if (currentQuestionIndex < currentPartQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handleSaveAndNext = (): void => { handleNext(); };

  const getQuestionStatusColor = (status: QuestionStatus): string => {
    switch (status) {
      case 'not-visited':     return 'bg-gray-300 text-gray-800';
      case 'not-answered':    return 'bg-red-500 text-white';
      case 'answered':        return 'bg-green-500 text-white';
      case 'marked':          return 'bg-purple-500 text-white';
      case 'answered-marked': return 'bg-blue-500 text-white';
      default:                return 'bg-gray-300 text-gray-800';
    }
  };

  const getStatusCounts = () => {
    const partQIds = getCurrentPartQuestions().map(q => q.id);
    const partSession = questions.filter(q => partQIds.includes(q.id));
    return {
      answered:   partSession.filter(q => q.status === 'answered' || q.status === 'answered-marked').length,
      notAnswered:partSession.filter(q => q.status === 'not-answered').length,
      marked:     partSession.filter(q => q.status === 'marked' || q.status === 'answered-marked').length,
      notVisited: partSession.filter(q => q.status === 'not-visited').length,
    };
  };

  const handleSaveSettings = (newUser: User, newQuestions: MasterQuestion[]): void => {
    setUser(newUser);
    setMasterQuestions(newQuestions);
    setQuestions(prev => {
      const existingIds = new Set(prev.map(q => q.id));
      const toAdd: SessionQuestion[] = newQuestions
        .filter(q => !existingIds.has(q.id))
        .map(q => ({ id: q.id, part: q.part, selectedOption: null, isMarked: false, status: 'not-visited' as QuestionStatus }));
      return [...prev, ...toAdd];
    });
  };

  const handleSubmitConfirm = (): void => { setShowSubmit(false); setSubmitted(true); };

  const handleRetake = (): void => {
    const fresh: SessionQuestion[] = masterQuestions.map(q => ({
      id: q.id, part: q.part, selectedOption: null, isMarked: false, status: 'not-visited' as QuestionStatus,
    }));
    setQuestions(fresh);
    setTimeLeft(60 * 60);
    setSubmitted(false);
    setCurrentPart('A');
    setCurrentQuestionIndex(0);
  };

  const statusCounts = getStatusCounts();

  // Results view
  if (submitted) {
    return (
      <>
        {showSettings && (
          <SettingsModal
            user={user}
            questions={masterQuestions}
            onSave={handleSaveSettings}
            onClose={() => setShowSettings(false)}
          />
        )}
        <ResultsScreen
          masterQuestions={masterQuestions}
          sessionQuestions={questions}
          user={user}
          onRetake={handleRetake}
        />
      </>
    );
  }

  // Main Test UI
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">

      {showSettings && (
        <SettingsModal
          user={user}
          questions={masterQuestions}
          onSave={handleSaveSettings}
          onClose={() => setShowSettings(false)}
        />
      )}
      {showSubmit && (
        <SubmitModal
          questions={questions}
          onConfirm={handleSubmitConfirm}
          onCancel={() => setShowSubmit(false)}
        />
      )}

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
                <div className={`text-2xl font-bold font-mono tabular-nums ${timeLeft < 300 ? 'text-red-300 animate-pulse' : ''}`}>
                  {formatTime(timeLeft)}
                </div>
              </div>
              <div className="flex gap-3 items-center">
                <div className="relative">
                  {user.image ? (
                    <img
                      src={user.image}
                      alt="User"
                      className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-lg ring-4 ring-white/30"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center text-white font-bold text-lg border-2 border-white/50 shadow-lg ring-4 ring-white/30">
                      {user.name?.[0]?.toUpperCase() || '?'}
                    </div>
                  )}
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white"></div>
                </div>
                <div className="relative">
                  <button
                    onClick={() => setShowSettings(true)}
                    className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-white border-2 border-white/30 shadow-lg ring-4 ring-white/30 hover:bg-white/25 transition-all"
                    title="Settings"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <circle cx="12" cy="12" r="3" strokeWidth={2} />
                      <path strokeWidth={2} d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
                    </svg>
                  </button>
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-indigo-400 rounded-full border-2 border-white"></div>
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
              <span className="font-semibold text-gray-900">{user.name}</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
              </svg>
              <span className="text-gray-600 text-sm">Roll Number:</span>
              <span className="font-semibold text-gray-900">{user.rollNo}</span>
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
              {PARTS.map(part => (
                <button
                  key={part}
                  onClick={() => { setCurrentPart(part); setCurrentQuestionIndex(0); }}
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
                <div className={`text-xl font-bold font-mono tabular-nums ${timeLeft < 300 ? 'text-red-600 animate-pulse' : 'text-amber-900'}`}>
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
            {currentQ && (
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
                    {currentQ.isMarked && (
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
                    <p className="text-lg text-gray-800 leading-relaxed">{currentQ.question}</p>
                  </div>

                  <div className="space-y-3 mb-8">
                    {currentQ.options.map((option, index) => (
                      <label
                        key={index}
                        className={`group flex items-start gap-4 p-4 rounded-xl cursor-pointer transition-all duration-200 ${
                          currentQ.selectedOption === index
                            ? 'bg-gradient-to-r from-indigo-50 to-blue-50 border-2 border-indigo-400 shadow-md scale-[1.02]'
                            : 'bg-gray-50 border-2 border-gray-200 hover:border-indigo-200 hover:bg-indigo-50/30 hover:shadow-md'
                        }`}
                      >
                        <div className={`flex-shrink-0 w-6 h-6 rounded-full border-2 mt-0.5 flex items-center justify-center transition-all ${
                          currentQ.selectedOption === index
                            ? 'border-indigo-600 bg-indigo-600'
                            : 'border-gray-400 group-hover:border-indigo-400'
                        }`}>
                          {currentQ.selectedOption === index && (
                            <div className="w-2 h-2 bg-white rounded-full"></div>
                          )}
                        </div>
                        <input
                          type="radio"
                          name="option"
                          checked={currentQ.selectedOption === index}
                          onChange={() => handleOptionSelect(index)}
                          className="hidden"
                        />
                        <span className={`flex-1 ${currentQ.selectedOption === index ? 'text-gray-900 font-medium' : 'text-gray-700'}`}>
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
                        currentQ.isMarked
                          ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/50 hover:shadow-xl'
                          : 'bg-purple-50 text-purple-700 hover:bg-purple-100 shadow-md hover:shadow-lg'
                      }`}
                    >
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v14l-5-2.5L5 18V4z" />
                      </svg>
                      {currentQ.isMarked ? 'Unmark Review' : 'Mark for Review'}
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
            )}
          </div>

          {/* Question Numbers Panel */}
          <div className="lg:col-span-1">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 overflow-hidden sticky top-6">
              <div className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white px-6 py-4">
                <h3 className="font-bold text-lg">Part {currentPart} Overview</h3>
                <p className="text-blue-100 text-sm mt-1">Select a question to navigate</p>
              </div>

              <div className="p-6">
                {/* Question Grid */}
                <div className="grid grid-cols-5 gap-2 mb-6">
                  {getCurrentPartQuestions().map((masterQ, index) => {
                    const sq = getSessionQ(masterQ.id);
                    return (
                      <button
                        key={masterQ.id}
                        onClick={() => handleQuestionClick(index)}
                        className={`relative w-full aspect-square rounded-lg flex items-center justify-center font-bold text-sm transition-all duration-200 ${
                          getQuestionStatusColor(sq.status)
                        } ${
                          index === currentQuestionIndex
                            ? 'ring-4 ring-indigo-400 ring-offset-2 scale-110 shadow-lg'
                            : 'hover:scale-105 shadow-md hover:shadow-lg'
                        }`}
                      >
                        {index + 1}
                        {sq.isMarked && (
                          <div className="absolute -top-1 -right-1">
                            <svg className="w-4 h-4 text-yellow-400 drop-shadow-lg" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          </div>
                        )}
                      </button>
                    );
                  })}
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
                  {[
                    ['bg-green-500',  'Answered'],
                    ['bg-red-500',    'Not Answered'],
                    ['bg-purple-500', 'Marked for Review'],
                    ['bg-gray-300',   'Not Visited'],
                    ['bg-blue-500',   'Answered & Marked'],
                  ].map(([bg, label]) => (
                    <div key={label} className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg ${bg} shadow-md flex-shrink-0`}></div>
                      <span className="text-gray-700">{label}</span>
                    </div>
                  ))}
                </div>

                {/* Submit Button */}
                <button
                  onClick={() => setShowSubmit(true)}
                  className="w-full px-6 py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all duration-200 font-bold shadow-lg shadow-green-500/50 hover:shadow-xl flex items-center justify-center gap-2 group"
                >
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