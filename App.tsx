import React, { useState, useCallback, useEffect } from 'react';
import { quizData } from './data/quizData';
import type { QuizQuestion } from './types';

const SOUNDS = {
  CORRECT: 'https://s3.amazonaws.com/freecodecamp/drums/correct.mp3',
  INCORRECT: 'https://s3.amazonaws.com/freecodecamp/drums/wrong.mp3',
  CLICK: 'https://actions.google.com/sounds/v1/ui/button_press.ogg',
  FINISH: 'https://actions.google.com/sounds/v1/achievements/trophy.ogg'
};

const SoundOnIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
  </svg>
);

const SoundOffIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9l4 4m0-4l-4 4" />
  </svg>
);


const App = () => {
  const [gameState, setGameState] = useState<'selecting' | 'playing' | 'finished'>('selecting');
  const [difficulty, setDifficulty] = useState<string | null>(null);
  const [currentQuestions, setCurrentQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState<boolean>(false);
  const [lastSelectedDifficulty, setLastSelectedDifficulty] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  
  const playSound = useCallback((soundUrl: string) => {
    if (!isMuted) {
      const audio = new Audio(soundUrl);
      audio.play().catch(e => console.error("Error playing sound:", e));
    }
  }, [isMuted]);

  useEffect(() => {
    const savedDifficulty = localStorage.getItem('quizDifficulty');
    if (savedDifficulty && quizData[savedDifficulty]) {
      setLastSelectedDifficulty(savedDifficulty);
    }
  }, []);

  useEffect(() => {
    if (gameState === 'finished') {
      playSound(SOUNDS.FINISH);
    }
  }, [gameState, playSound]);

  const handleDifficultySelect = (level: string) => {
    playSound(SOUNDS.CLICK);
    setDifficulty(level);
    setCurrentQuestions(quizData[level]);
    localStorage.setItem('quizDifficulty', level);
    setGameState('playing');
    // Reset quiz state for the new level
    setCurrentQuestionIndex(0);
    setScore(0);
    setSelectedAnswer(null);
    setIsAnswered(false);
  };

  const currentQuestion: QuizQuestion | undefined = currentQuestions[currentQuestionIndex];

  const handleAnswerSelect = (answer: string) => {
    if (isAnswered || !currentQuestion) return;
    setSelectedAnswer(answer);
    setIsAnswered(true);
    if (answer === currentQuestion.correctAnswer) {
      playSound(SOUNDS.CORRECT);
      setScore(prevScore => prevScore + 1);
    } else {
      playSound(SOUNDS.INCORRECT);
    }
  };

  const handleNextQuestion = () => {
    playSound(SOUNDS.CLICK);
    if (currentQuestionIndex < currentQuestions.length - 1) {
      setCurrentQuestionIndex(prevIndex => prevIndex + 1);
      setSelectedAnswer(null);
      setIsAnswered(false);
    } else {
      setGameState('finished');
    }
  };
  
  const restartQuiz = useCallback(() => {
    playSound(SOUNDS.CLICK);
    setGameState('playing');
    setCurrentQuestionIndex(0);
    setScore(0);
    setSelectedAnswer(null);
    setIsAnswered(false);
  }, [playSound]);

  const changeDifficulty = useCallback(() => {
    playSound(SOUNDS.CLICK);
    setGameState('selecting');
    setDifficulty(null);
    setCurrentQuestions([]);
  }, [playSound]);

  const getOptionButtonClass = (option: string): string => {
    const baseClass = "w-full text-left p-4 rounded-lg border-2 transition-all duration-300 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-opacity-50";
    
    if (!isAnswered || !currentQuestion) {
      return `${baseClass} bg-slate-700/50 border-slate-600 hover:bg-slate-600/70 hover:border-blue-500 focus:ring-blue-400`;
    }

    const isCorrect = option === currentQuestion.correctAnswer;
    const isSelected = option === selectedAnswer;

    if (isCorrect) {
      return `${baseClass} bg-green-500/80 border-green-400 text-white font-bold`;
    }
    if (isSelected && !isCorrect) {
      return `${baseClass} bg-red-500/80 border-red-400 text-white font-bold`;
    }
    
    return `${baseClass} bg-slate-800/60 border-slate-700 cursor-not-allowed opacity-60`;
  };
  
  const ProgressBar = ({ current, total }: { current: number, total: number }) => {
    const percentage = total > 0 ? ((current + 1) / total) * 100 : 0;
    return (
      <div className="w-full bg-slate-700 rounded-full h-2.5 mb-4">
        <div className="bg-blue-500 h-2.5 rounded-full transition-all duration-500" style={{ width: `${percentage}%` }}></div>
      </div>
    );
  };

  const renderContent = () => {
    if (gameState === 'selecting') {
      return (
        <div className="text-center">
          <h2 className="text-3xl font-bold mb-6">ಕಠಿಣತೆಯ ಮಟ್ಟವನ್ನು ಆಯ್ಕೆಮಾಡಿ</h2>
          <p className="text-slate-400 mb-8">Choose a Difficulty Level</p>
          <div className="flex flex-col md:flex-row gap-4 justify-center">
            {Object.keys(quizData).map(level => (
              <button
                key={level}
                onClick={() => handleDifficultySelect(level)}
                className={`w-full md:w-auto font-bold py-3 px-8 rounded-lg transition-transform transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-opacity-50 ${
                  lastSelectedDifficulty === level 
                  ? 'bg-purple-600 hover:bg-purple-700 focus:ring-purple-500'
                  : 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (gameState === 'finished') {
      return (
        <div className="text-center">
          <h2 className="text-3xl font-bold mb-4">ರಸಪ್ರಶ್ನೆ ಪೂರ್ಣಗೊಂಡಿದೆ!</h2>
          <p className="text-xl text-slate-300 mb-6">
            ನಿಮ್ಮ ಅಂತಿಮ ಅಂಕ:
          </p>
          <p className="text-6xl font-black mb-8 text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-blue-500">
            {score} <span className="text-3xl text-slate-300">/ {currentQuestions.length}</span>
          </p>
          <div className="flex flex-col md:flex-row gap-4 justify-center">
            <button
              onClick={restartQuiz}
              className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg transition-transform transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-blue-500 focus:ring-opacity-50"
            >
              ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ (Try Again)
            </button>
            <button
              onClick={changeDifficulty}
              className="w-full md:w-auto bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-8 rounded-lg transition-transform transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-purple-500 focus:ring-opacity-50"
            >
              ಹಂತ ಬದಲಿಸಿ (Change Level)
            </button>
          </div>
        </div>
      );
    }
    
    if (gameState === 'playing' && currentQuestion) {
      return (
        <div>
          <div className="mb-6 flex justify-between items-center text-slate-300">
            <p className="font-semibold text-lg">ಪ್ರಶ್ನೆ {currentQuestionIndex + 1}<span className="text-slate-500">/{currentQuestions.length}</span></p>
            <p className="font-bold text-xl bg-slate-700/50 px-3 py-1 rounded-md">ಅಂಕ: {score}</p>
          </div>
          <ProgressBar current={currentQuestionIndex} total={currentQuestions.length} />
          <h2 className="text-2xl md:text-3xl font-semibold mb-6 min-h-[80px]">
            {currentQuestion.question}
          </h2>
          <div className="space-y-4 mb-8">
            {currentQuestion.options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleAnswerSelect(option)}
                disabled={isAnswered}
                className={getOptionButtonClass(option)}
              >
                {option}
              </button>
            ))}
          </div>
          {isAnswered && (
            <button
              onClick={handleNextQuestion}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-purple-500 focus:ring-opacity-50"
            >
              {currentQuestionIndex < currentQuestions.length - 1 ? "ಮುಂದಿನ ಪ್ರಶ್ನೆ (Next Question)" : "ಫಲಿತಾಂಶ ನೋಡಿ (View Results)"}
            </button>
          )}
        </div>
      );
    }

    return null; // Should not happen
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-gray-900 to-slate-800 text-white flex flex-col items-center justify-center p-4 font-sans">
      <div className="w-full max-w-2xl relative">
        <h1 className="text-4xl md:text-5xl font-extrabold text-center mb-2 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
          ಸಾಮಾನ್ಯ ಜ್ಞಾನ ರಸಪ್ರಶ್ನೆ
        </h1>
        <p className="text-center text-slate-400 mb-8">General Knowledge Quiz</p>
        
        <button
          onClick={() => setIsMuted(!isMuted)}
          className="absolute -top-4 right-0 p-2 rounded-full bg-slate-700/50 hover:bg-slate-600/70 transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-slate-900"
          aria-label={isMuted ? "Unmute sounds" : "Mute sounds"}
        >
          {isMuted ? <SoundOffIcon /> : <SoundOnIcon />}
        </button>

        <div className="bg-white/10 backdrop-blur-md rounded-2xl shadow-2xl p-6 md:p-8 border border-slate-700 min-h-[400px] flex items-center justify-center">
          {renderContent()}
        </div>
        <footer className="text-center mt-8 text-slate-500 text-sm">
          <p>Powered by React & Tailwind CSS</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
