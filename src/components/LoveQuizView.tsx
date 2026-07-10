import React, { useState, useEffect } from 'react';
import { QuizAnswer, User } from '../types';
import { HelpCircle, Sparkles, MessageCircle, Heart, Lock, Unlock, Eye, PlusCircle, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useFirestoreSync } from '../lib/firebase';

interface LoveQuizViewProps {
  currentUser: User;
  isReadOnly?: boolean;
}

interface QuizQuestion {
  id: string;
  question: string;
  category: string;
}

const PRESET_QUESTIONS: QuizQuestion[] = [
  {
    id: 'quiz-1',
    question: 'Di mana tempat kencan pertama kita dan apa yang kita makan saat itu? 🗺️🍜',
    category: 'Kenangan',
  },
  {
    id: 'quiz-2',
    question: 'Siapa yang paling sering ngambek kalau telat dibalas chatnya? 📱😤',
    category: 'Kebiasaan',
  },
  {
    id: 'quiz-3',
    question: 'Apa kebiasaan kecil pasanganmu yang paling membuatmu jatuh cinta? 👀💖',
    category: 'Romantis',
  },
  {
    id: 'quiz-4',
    question: 'Sebutkan 3 kata yang mendeskripsikan hubungan cinta kita! ✨💞',
    category: 'Hubungan',
  },
  {
    id: 'quiz-5',
    question: 'Apa mimpi terbesar atau liburan impian yang ingin diwujudkan bersama? ✈️🏝️',
    category: 'Masa Depan',
  },
];

export default function LoveQuizView({ currentUser, isReadOnly }: LoveQuizViewProps) {
  const [questions, setQuestions] = useFirestoreSync<QuizQuestion[]>(
    'quiz_questions',
    PRESET_QUESTIONS,
    isReadOnly
  );

  const [answers, setAnswers] = useFirestoreSync<QuizAnswer[]>(
    'quiz_answers',
    [],
    isReadOnly
  );

  const [activeQuestionId, setActiveQuestionId] = useState<string>(() => {
    return questions[0]?.id || 'quiz-1';
  });

  // Custom question add state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newQuestionText, setNewQuestionText] = useState('');
  const [newQuestionCategory, setNewQuestionCategory] = useState('Umum');

  // Answer text field state
  const [typedAnswer, setTypedAnswer] = useState('');
  const [isSavedSuccessfully, setIsSavedSuccessfully] = useState(false);

  const activeQuestion = questions.find((q) => q.id === activeQuestionId) || questions[0];

  const activeAnswerObj = answers.find((ans) => ans.questionId === activeQuestionId) || {
    questionId: activeQuestionId,
    tegarAnswer: '',
    maulAnswer: '',
    updatedAt: '',
  };

  // Sync answer input box with the current saved answer for the current user role
  useEffect(() => {
    if (currentUser.role === 'tegar') {
      setTypedAnswer(activeAnswerObj.tegarAnswer || '');
    } else if (currentUser.role === 'maul') {
      setTypedAnswer(activeAnswerObj.maulAnswer || '');
    } else {
      setTypedAnswer(''); // visitor
    }
    setIsSavedSuccessfully(false);
  }, [activeQuestionId, currentUser.role, answers]);

  const handleSaveAnswer = (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) return;
    if (!typedAnswer.trim()) return;

    const role = currentUser.role === 'visitor' ? 'tegar' : currentUser.role; // Safe fallbacks

    setAnswers((prev) => {
      const existingIdx = prev.findIndex((a) => a.questionId === activeQuestionId);
      const nowStr = new Date().toISOString().split('T')[0];

      if (existingIdx > -1) {
        const copy = [...prev];
        copy[existingIdx] = {
          ...copy[existingIdx],
          [`${role}Answer`]: typedAnswer.trim(),
          updatedAt: nowStr,
        };
        return copy;
      } else {
        const newAns: QuizAnswer = {
          questionId: activeQuestionId,
          [role === 'tegar' ? 'tegarAnswer' : 'maulAnswer']: typedAnswer.trim(),
          updatedAt: nowStr,
        };
        return [...prev, newAns];
      }
    });

    setIsSavedSuccessfully(true);
    setTimeout(() => setIsSavedSuccessfully(false), 2500);
  };

  const handleAddQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestionText.trim()) return;

    const newQ: QuizQuestion = {
      id: `quiz-custom-${Date.now()}`,
      question: newQuestionText.trim(),
      category: newQuestionCategory.trim() || 'Custom',
    };

    setQuestions((prev) => [...prev, newQ]);
    setActiveQuestionId(newQ.id);
    setNewQuestionText('');
    setNewQuestionCategory('Umum');
    setShowAddForm(false);
  };

  const handleDeleteQuestion = (id: string, qText: string) => {
    if (isReadOnly) return;
    if (id.startsWith('quiz-custom-')) {
      if (confirm(`Hapus pertanyaan kustom "${qText}"?`)) {
        setQuestions((prev) => prev.filter((q) => q.id !== id));
        setAnswers((prev) => prev.filter((a) => a.questionId !== id));
        // Reset active selection if needed
        setTimeout(() => {
          setActiveQuestionId(PRESET_QUESTIONS[0].id);
        }, 100);
      }
    } else {
      alert('Pertanyaan preset bawaan tidak bisa dihapus ya sayang! ❤️');
    }
  };

  // Helper visibility statuses
  const tegarAnswered = !!activeAnswerObj.tegarAnswer;
  const maulAnswered = !!activeAnswerObj.maulAnswer;
  const bothAnswered = tegarAnswered && maulAnswered;

  // Answers should only be shown if both have answered, OR if current login is the one who answered, OR if the login is visitor
  const canShowTegarAnswer = currentUser.role === 'tegar' || bothAnswered || currentUser.role === 'visitor';
  const canShowMaulAnswer = currentUser.role === 'maul' || bothAnswered || currentUser.role === 'visitor';

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div className="text-center max-w-xl mx-auto space-y-2 select-none">
        <div className="inline-flex items-center gap-1.5 bg-[#FFF0F3] border border-pink-100 text-[#FF4D8D] px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">
          <HelpCircle className="w-3.5 h-3.5 animate-spin" />
          <span>Kuis Kecocokan Cinta</span>
        </div>
        <h2 className="font-serif text-3xl font-extrabold text-gray-800">Love Quiz & Trivia 📝💞</h2>
        <p className="text-sm text-gray-500 leading-relaxed">
          Tulis jawaban rahasiamu untuk pertanyaan-pertanyaan seru di bawah ini. Jawabanmu akan terbuka jika pasanganmu juga sudah menjawabnya!
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
        {/* Left column: Question List */}
        <div className="lg:col-span-1 bg-white/95 backdrop-blur-md p-4 rounded-3xl border border-pink-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between select-none border-b border-pink-100 pb-3">
            <h3 className="text-xs font-extrabold text-[#FF4D8D] uppercase tracking-wider flex items-center gap-1.5">
              <MessageCircle className="w-4 h-4 text-[#FF85B2]" />
              <span>Daftar Pertanyaan:</span>
            </h3>
            {!isReadOnly && (
              <button
                onClick={() => setShowAddForm(!showAddForm)}
                className="p-1 bg-[#FFF0F3] hover:bg-[#FF85B2] hover:text-white rounded-lg text-[#FF4D8D] transition-all"
                title="Tambah pertanyaan baru"
              >
                <PlusCircle className="w-4.5 h-4.5 cursor-pointer" />
              </button>
            )}
          </div>

          {/* Add Form (Collapsible) */}
          <AnimatePresence>
            {showAddForm && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                onSubmit={handleAddQuestion}
                className="p-3 bg-pink-50/50 rounded-2xl border border-pink-100 space-y-3 overflow-hidden"
              >
                <div>
                  <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1">Pertanyaan Baru:</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Apa film bioskop pertama kita?"
                    value={newQuestionText}
                    onChange={(e) => setNewQuestionText(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs border border-pink-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF85B2] bg-white font-sans"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1">Kategori:</label>
                  <input
                    type="text"
                    placeholder="Contoh: Film / Hobi (Opsional)"
                    value={newQuestionCategory}
                    onChange={(e) => setNewQuestionCategory(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs border border-pink-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF85B2] bg-white font-sans"
                  />
                </div>
                <div className="flex gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="flex-1 py-1.5 bg-gray-100 text-gray-500 rounded-lg text-[10px] font-bold uppercase transition-all cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-1.5 bg-[#FF85B2] text-white rounded-lg text-[10px] font-bold uppercase transition-all border border-black/5 cursor-pointer"
                  >
                    Tambah
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Question buttons container */}
          <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
            {questions.map((q) => {
              const isActive = q.id === activeQuestionId;
              const ansObj = answers.find((a) => a.questionId === q.id);
              const doneCount = (ansObj?.tegarAnswer ? 1 : 0) + (ansObj?.maulAnswer ? 1 : 0);
              const isCustom = q.id.startsWith('quiz-custom-');

              return (
                <div
                  key={q.id}
                  className={`group relative flex items-center justify-between rounded-2xl border transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#FFF0F3] border-[#FF85B2] text-[#FF4D8D] font-bold'
                      : 'bg-white border-pink-50 text-gray-600 hover:bg-pink-50/20'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveQuestionId(q.id)}
                    className="flex-1 text-left p-3 text-xs flex flex-col gap-1 min-w-0"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] font-bold uppercase bg-white/80 border border-pink-100 px-1.5 py-0.5 rounded-md text-gray-400">
                        {q.category}
                      </span>
                      {doneCount === 2 ? (
                        <span className="text-[9px] text-green-500 font-bold bg-green-50 px-1 rounded-md">Terbuka 🎉</span>
                      ) : doneCount === 1 ? (
                        <span className="text-[9px] text-[#FF85B2] font-bold bg-pink-50 px-1 rounded-md animate-pulse">Menunggu ⏳</span>
                      ) : (
                        <span className="text-[9px] text-gray-400 font-bold bg-gray-50 px-1 rounded-md">Kosong 💤</span>
                      )}
                    </div>
                    <p className="truncate w-full pr-4">{q.question}</p>
                  </button>

                  {/* Delete button only for custom questions */}
                  {isCustom && !isReadOnly && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteQuestion(q.id, q.question);
                      }}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1 bg-white hover:bg-red-50 text-gray-300 hover:text-red-500 rounded-md border border-gray-100 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                      title="Hapus Pertanyaan"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right column: Question Detail, Answer Editor & Reveal Comparison */}
        <div className="lg:col-span-2 bg-white/95 backdrop-blur-md p-6 rounded-3xl border border-pink-100 shadow-sm space-y-6">
          {activeQuestion ? (
            <div className="space-y-6">
              {/* Question Banner */}
              <div className="bg-[#FFF0F3]/60 p-4.5 rounded-2xl border border-pink-50/50 relative overflow-hidden select-none">
                <span className="absolute right-3 top-3 text-pink-200/50 text-4xl font-serif">?</span>
                <span className="inline-block bg-[#FF85B2] text-white text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full mb-2">
                  Kategori: {activeQuestion.category}
                </span>
                <h3 className="font-serif text-lg font-extrabold text-gray-800 leading-snug">
                  {activeQuestion.question}
                </h3>
              </div>

              {/* Secret Answers Comparison Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Tegar's Card */}
                <div
                  className={`p-4 rounded-2xl border relative flex flex-col h-32 justify-between ${
                    bothAnswered
                      ? 'bg-[#EBFDF5] border-green-200'
                      : tegarAnswered
                      ? 'bg-pink-50/10 border-pink-200'
                      : 'bg-gray-50/50 border-gray-100 border-dashed'
                  }`}
                >
                  <div className="flex items-center justify-between border-b border-gray-100 pb-1.5 select-none">
                    <span className="text-xs font-black text-gray-700 tracking-wider flex items-center gap-1.5">
                      👦 Tegar
                    </span>
                    {tegarAnswered ? (
                      <span className="text-[9px] text-green-600 bg-green-50 font-bold px-1.5 py-0.5 rounded-md flex items-center gap-0.5">
                        <Eye className="w-3 h-3" /> Sudah Jawab
                      </span>
                    ) : (
                      <span className="text-[9px] text-gray-400 bg-gray-100 font-semibold px-1.5 py-0.5 rounded-md flex items-center gap-0.5">
                        <Lock className="w-3 h-3" /> Belum Jawab
                      </span>
                    )}
                  </div>

                  {/* Conditional Render of answer */}
                  <div className="flex-1 flex items-center justify-center pt-2 overflow-y-auto max-h-24">
                    {tegarAnswered ? (
                      canShowTegarAnswer ? (
                        <p className="text-xs text-gray-600 leading-relaxed italic text-center">
                          "{activeAnswerObj.tegarAnswer}"
                        </p>
                      ) : (
                        <div className="text-center select-none space-y-1">
                          <Lock className="w-5 h-5 text-[#FF85B2] mx-auto animate-bounce" />
                          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Jawaban Terkunci 🔒</p>
                          <p className="text-[8px] text-gray-400 font-normal">Isi jawabanmu dulu untuk membuka!</p>
                        </div>
                      )
                    ) : (
                      <p className="text-[10px] text-gray-300 font-mono italic text-center select-none">Belum diisi oleh Tegar...</p>
                    )}
                  </div>
                </div>

                {/* Maul's Card */}
                <div
                  className={`p-4 rounded-2xl border relative flex flex-col h-32 justify-between ${
                    bothAnswered
                      ? 'bg-[#EBFDF5] border-green-200'
                      : maulAnswered
                      ? 'bg-pink-50/10 border-pink-200'
                      : 'bg-gray-50/50 border-gray-100 border-dashed'
                  }`}
                >
                  <div className="flex items-center justify-between border-b border-gray-100 pb-1.5 select-none">
                    <span className="text-xs font-black text-gray-700 tracking-wider flex items-center gap-1.5">
                      👧 Maul
                    </span>
                    {maulAnswered ? (
                      <span className="text-[9px] text-green-600 bg-green-50 font-bold px-1.5 py-0.5 rounded-md flex items-center gap-0.5">
                        <Eye className="w-3 h-3" /> Sudah Jawab
                      </span>
                    ) : (
                      <span className="text-[9px] text-gray-400 bg-gray-100 font-semibold px-1.5 py-0.5 rounded-md flex items-center gap-0.5">
                        <Lock className="w-3 h-3" /> Belum Jawab
                      </span>
                    )}
                  </div>

                  {/* Conditional Render of answer */}
                  <div className="flex-1 flex items-center justify-center pt-2 overflow-y-auto max-h-24">
                    {maulAnswered ? (
                      canShowMaulAnswer ? (
                        <p className="text-xs text-gray-600 leading-relaxed italic text-center">
                          "{activeAnswerObj.maulAnswer}"
                        </p>
                      ) : (
                        <div className="text-center select-none space-y-1">
                          <Lock className="w-5 h-5 text-[#FF85B2] mx-auto animate-bounce" />
                          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Jawaban Terkunci 🔒</p>
                          <p className="text-[8px] text-gray-400 font-normal">Isi jawabanmu dulu untuk membuka!</p>
                        </div>
                      )
                    ) : (
                      <p className="text-[10px] text-gray-300 font-mono italic text-center select-none">Belum diisi oleh Maul...</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Both Answered Celebratory Message */}
              {bothAnswered && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-green-50 border border-green-100 p-3.5 rounded-2xl text-center space-y-1 select-none"
                >
                  <div className="flex items-center justify-center gap-1.5 text-green-600 font-black text-xs md:text-sm uppercase tracking-wide">
                    <Heart className="w-4 h-4 fill-green-500 text-green-500 animate-pulse" />
                    <span>Jawaban Terbuka! Kalian Sangat Kompak! 💖🏆</span>
                  </div>
                  <p className="text-[10px] text-green-600 leading-relaxed max-w-md mx-auto">
                    Kombinasi kenangan Tegar dan impian Maul membuat hubungan ini semakin kokoh dan bermakna setiap detiknya!
                  </p>
                </motion.div>
              )}

              {/* Form Input for current logged-in user */}
              {!isReadOnly && currentUser.role !== 'visitor' ? (
                <form onSubmit={handleSaveAnswer} className="border-t border-pink-50 pt-5 space-y-3">
                  <div className="flex items-center justify-between select-none">
                    <label className="text-xs font-extrabold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#FF85B2] animate-pulse" />
                      <span>Jawaban Kamu ({currentUser.name === 'tegar' ? 'Tegar' : 'Maul'}):</span>
                    </label>
                    <span className="text-[10px] font-mono text-gray-400 italic">Disimpan privat sampai pasanganmu menjawab</span>
                  </div>

                  <textarea
                    rows={3}
                    required
                    placeholder="Tuliskan jawaban tulusmu di sini sayang... Ceritakan kenanganmu sejujur mungkin 💖"
                    value={typedAnswer}
                    onChange={(e) => {
                      setTypedAnswer(e.target.value);
                      setIsSavedSuccessfully(false);
                    }}
                    className="w-full px-4 py-3 text-xs border border-pink-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#FF85B2] bg-pink-50/10 placeholder-gray-300 font-sans leading-relaxed"
                  />

                  <div className="flex items-center justify-between gap-4">
                    {/* Status Feedback */}
                    <div className="flex-1">
                      <AnimatePresence>
                        {isSavedSuccessfully && (
                          <motion.p
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -10 }}
                            className="text-[11px] text-green-600 font-extrabold flex items-center gap-1 bg-green-50 border border-green-100 px-3 py-1 rounded-full w-fit select-none"
                          >
                            <span>✓</span>
                            <span>Jawaban berhasil disimpan! 💖</span>
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>

                    <button
                      type="submit"
                      disabled={!typedAnswer.trim()}
                      className={`px-6 py-2.5 rounded-2xl text-xs font-black tracking-wider uppercase transition-all shadow-md active:scale-95 border border-black/10 flex items-center gap-1.5 cursor-pointer select-none ${
                        typedAnswer.trim()
                          ? 'bg-[#FF85B2] hover:bg-[#FF4D8D] text-white shadow-pink-100'
                          : 'bg-gray-100 text-gray-400 border-gray-100 cursor-not-allowed shadow-none'
                      }`}
                    >
                      <Unlock className="w-3.5 h-3.5" />
                      <span>Simpan Jawaban</span>
                    </button>
                  </div>
                </form>
              ) : (
                <div className="border-t border-pink-50 pt-5 text-center select-none bg-gray-50/50 p-4 rounded-2xl border border-dashed border-gray-100">
                  <p className="text-xs text-gray-400 font-medium">
                    {isReadOnly
                      ? 'Sesi Visitor / Guest hanya bisa membaca jawaban manis dari Tegar & Maul. 🔐💞'
                      : 'Kamu masuk sebagai admin/moderator. Silakan login sebagai Tegar atau Maul untuk menjawab kuis ini! ❤️'}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12 select-none">
              <p className="text-3xl">📝</p>
              <h4 className="font-serif text-base font-bold text-gray-600 mt-2">Pilih salah satu pertanyaan di sebelah kiri</h4>
              <p className="text-xs text-gray-400 mt-1">
                Silakan ketuk daftar pertanyaan untuk mulai bermain kuis cinta bersama pasanganmu!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
