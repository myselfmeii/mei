import React, { useState } from 'react';
import './Alphagame.css';


// --- Data ---
const QUESTIONS = [
  { id: 1, question: " Tell me the English alphabet Which letter is a bug?", answer: "B" },
  { id: 2, question: "Which letter is a drink?", answer: "T" },
  { id: 3, question: "Which letter is a vegetable?", answer: "P" },
  { id: 4, question: "Which letter means you agree?", answer: "K" },
  { id: 5, question: "Alphabet that is a question?", answer: "Y" },
  { id: 6, question: "Which letter is a line?", answer: "Q" },
  { id: 7, question: "Which letter is something wrong?", answer: "X" },
  { id: 8, question: "Which letter is a exclamation?", answer: "O" },
  { id: 9, question: "Which letter is a part of your body?", answer: "I" },
  { id: 10, question: "Which letter is always looking at you?", answer: "U" }
];

// --- Icons (Inline SVGs) ---
const Icons = {
  ArrowRight: () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>,
  ArrowLeft: () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>,
  Check: () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
  X: () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  Skip: () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/></svg>,
  Refresh: () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 4v6h-6"/><path d="M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>,
  Exit: () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
};

export default function AlphabetGame() {
  const [view, setView] = useState('start'); // 'start', 'game', 'result'
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState('');
  const [status, setStatus] = useState('typing'); // 'typing', 'checked'
  const [isCorrect, setIsCorrect] = useState(false);
  const [history, setHistory] = useState([]);

  // Start Game
  const startGame = () => {
    setIndex(0);
    setInput('');
    setStatus('typing');
    setHistory([]);
    setView('game');
  };

  // Exit Game (Redirects to /)
  const handleExit = () => {
    window.location.href = "/";
  };

  // Handle Input
  const handleInput = (e) => {
    if (status === 'checked') return;
    const val = e.target.value.slice(-1).toUpperCase(); // Force 1 char & uppercase
    if (/^[A-Z]?$/.test(val)) {
      setInput(val);
    }
  };

  // Check Answer
  const checkAnswer = () => {
    if (!input) return;
    const currentQ = QUESTIONS[index];
    const correct = input === currentQ.answer;
    
    setIsCorrect(correct);
    setStatus('checked');
  };

  // Next Question
  const handleNext = () => {
    const currentQ = QUESTIONS[index];
    const resultEntry = {
      q: currentQ.question,
      userAns: input,
      realAns: currentQ.answer,
      correct: isCorrect,
      skipped: false
    };

    setHistory([...history, resultEntry]);

    if (index < QUESTIONS.length - 1) {
      setIndex(index + 1);
      setInput('');
      setStatus('typing');
      setIsCorrect(false);
    } else {
      setView('result');
    }
  };

  // Skip Question
  const handleSkip = () => {
    const currentQ = QUESTIONS[index];
    const resultEntry = {
      q: currentQ.question,
      userAns: '-',
      realAns: currentQ.answer,
      correct: false,
      skipped: true
    };
    
    setHistory([...history, resultEntry]);

    if (index < QUESTIONS.length - 1) {
      setIndex(index + 1);
      setInput('');
      setStatus('typing');
      setIsCorrect(false);
    } else {
      setView('result');
    }
  };

  // Back Button
  const handleBack = () => {
    if (index > 0) {
      const newHistory = [...history];
      newHistory.pop();
      setHistory(newHistory);
      
      setIndex(index - 1);
      setInput('');
      setStatus('typing');
      setIsCorrect(false);
    }
  };

  // --- RENDER ---

  // 1. Start Screen
  if (view === 'start') {
    return (
      <div className="game-container fade-in">
        <div className="card">
          <h1 className="title">ALPHA<span className="accent">GAME</span></h1>
          <div className="rules-box">
            <h3>Rules</h3>
            <ul>
              <li>Answer every riddle with a single <strong>Alphabet Letter</strong>.</li>
              <li>Type in the dash, check your answer, then proceed.</li>
              <li>You can skip if you are stuck.</li>
            </ul>
          </div>
          <button className="btn btn-primary" onClick={startGame}>
            START <Icons.ArrowRight />
          </button>
        </div>
      </div>
    );
  }

  // 2. Result Screen
  if (view === 'result') {
    const score = history.filter(h => h.correct).length;
    return (
      <div className="game-container fade-in">
        <div className="card result-card">
          <h2 className="title">SCORE: <span className="accent">{score}</span> / {QUESTIONS.length}</h2>
          
          <div className="history-list">
            {history.map((item, i) => (
              <div key={i} className="history-item">
                <div className="h-left">
                  <span className="q-num">Q{i + 1}</span>
                  <span className="q-text">{item.q}</span>
                </div>
                <div className="h-right">
                  <div className={`ans-badge ${item.correct ? 'correct' : 'wrong'}`}>
                    You: {item.skipped ? 'SKIP' : item.userAns}
                  </div>
                  {!item.correct && (
                    <div className="ans-badge correct">Ans: {item.realAns}</div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="result-actions">
            <button className="btn btn-primary" onClick={startGame}>
              <Icons.Refresh /> Play Again
            </button>
            <button className="btn btn-secondary" onClick={handleExit}>
              <Icons.Exit /> Exit
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 3. Game Screen
  const currentQ = QUESTIONS[index];
  const isInputEmpty = input.length === 0;

  return (
    <div className="game-container">
      {/* Progress Bar */}
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${((index) / QUESTIONS.length) * 100}%` }}></div>
      </div>

      <div className="card game-card fade-in" key={index}> 
        
        {/* --- Top Right Exit Button --- */}
        <button className="btn-exit-top" onClick={handleExit} title="Exit Game">
          <Icons.Exit />
        </button>
        {/* ----------------------------- */}

        <div className="question-header">
          <span className="q-counter">Riddle {index + 1}</span>
          <h2 className="question-text">{currentQ.question}</h2>
        </div>

        {/* The Dash Input */}
        <div className="input-area">
          <input 
            type="text" 
            value={input}
            onChange={handleInput}
            disabled={status === 'checked'}
            className={`dash-input ${status === 'checked' ? (isCorrect ? 'valid' : 'invalid') : ''}`}
            autoFocus
          />
          <div className="status-icon">
            {status === 'checked' && isCorrect && <span className="icon-c"><Icons.Check /></span>}
            {status === 'checked' && !isCorrect && <span className="icon-w"><Icons.X /></span>}
          </div>
        </div>

        {/* Actions */}
        <div className="actions">
          {status === 'typing' ? (
            <button 
              className="btn btn-primary" 
              onClick={checkAnswer}
              disabled={isInputEmpty}
            >
              Check Answer
            </button>
          ) : (
            <button className="btn btn-primary" onClick={handleNext}>
              Next <Icons.ArrowRight />
            </button>
          )}
        </div>

        {/* Navigation */}
        <div className="nav-row">
          <div className="nav-left">
            {index > 0 && (
              <button className="btn-icon" onClick={handleBack} title="Back">
                <Icons.ArrowLeft /> Back
              </button>
            )}
          </div>
          <div className="nav-right">
            {status === 'typing' && (
              <button className="btn-icon" onClick={handleSkip} title="Skip">
                Skip <Icons.Skip />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}