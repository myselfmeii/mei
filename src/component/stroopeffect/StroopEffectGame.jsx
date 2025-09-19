import React, { useState, useEffect, useCallback, useMemo } from 'react';

const COLORS = [
  { name: 'Red', hex: '#FF4136' },
  { name: 'Blue', hex: '#0074D9' },
  { name: 'Green', hex: '#2ECC40' },
  { name: 'Yellow', hex: '#FFDC00' },
  { name: 'Purple', hex: '#B10DC9' },
  { name: 'Orange', hex: '#FF851B' },
  { name: 'Pink', hex: '#F012BE' },
  { name: 'Brown', hex: '#A52A2A' },
  { name: 'Black', hex: '#111111' },
  { name: 'White', hex: '#FFFFFF' },
];

const TOTAL_ROUNDS = 15;

const shuffleArray = (array) => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

const getTimeForRound = (round) => {
  if (round <= 5) return 3.5;       // Rounds 1-5
  if (round <= 10) return 3.0;      // Rounds 6-10
  if (round <= 13) return 2.5;      // Rounds 11-13
  return 2.0;                       // Rounds 14-15
};


const StroopEffectGame = () => {
  const [currentRound, setCurrentRound] = useState(1);
  const [timeLeft, setTimeLeft] = useState(getTimeForRound(1));
  const [gameState, setGameState] = useState('welcome'); 
  
  const [currentWord, setCurrentWord] = useState(null);
  const [currentColor, setCurrentColor] = useState(null);
  const [answerOptions, setAnswerOptions] = useState([]);

  const colorMap = useMemo(() =>
    COLORS.reduce((acc, color) => ({ ...acc, [color.name]: color.hex }), {}),
  []);

  const generateNewChallenge = useCallback(() => {
    let newWord = COLORS[Math.floor(Math.random() * COLORS.length)];
    let newColor = COLORS[Math.floor(Math.random() * COLORS.length)];
    while (newWord.name === newColor.name) {
      newColor = COLORS[Math.floor(Math.random() * COLORS.length)];
    }
    setCurrentWord(newWord);
    setCurrentColor(newColor);
    setAnswerOptions(shuffleArray(COLORS));
  }, []);

  useEffect(() => {
    if (gameState !== 'playing') return;

    if (timeLeft <= 0) {
      setGameState('round-failed');
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 0.05);
    }, 50);

    return () => clearInterval(timer);
  }, [timeLeft, gameState]);

  const handleAnswer = (selectedColor) => {
    if (gameState !== 'playing') return;

    const isCorrect = selectedColor.name === currentColor.name;

    if (isCorrect) {
      if (currentRound === TOTAL_ROUNDS) {
        setGameState('game-won');
      } else {
        const nextRound = currentRound + 1;
        setCurrentRound(nextRound);
        setTimeLeft(getTimeForRound(nextRound)); 
        generateNewChallenge();
      }
    } else {
      setGameState('round-failed');
    }
  };

  const startGame = () => {
    setCurrentRound(1);
    setTimeLeft(getTimeForRound(1));
    setGameState('playing');
    generateNewChallenge();
  };
  
  const exitToMenu = () => {
    setGameState('welcome');
  };

  const styles = getStyles();

  const renderWelcomeScreen = () => (
    <div style={styles.modalContent}>
        <a 
            style={styles.closeButton} 
           href='/'
        >
            &times;
        </a>
      <h1 style={styles.title}>🧠 Stroop Challenge</h1>
      <div style={styles.rulesContainer}>
        <p style={styles.rulePoint}>
            🎯 <span style={styles.highlightText}>Goal:</span> Click the button that matches the <span style={styles.highlightText}>font color</span>, not the word.
        </p>
        <p style={styles.rulePoint}>
            🏆 <span style={styles.highlightText}>Win:</span> Complete all <span style={styles.highlightText}>{TOTAL_ROUNDS} rounds</span> in a row.
        </p>
        <p style={styles.rulePoint}>
            ⏱️ <span style={styles.highlightText}>Timer:</span> The time limit gets shorter as you advance!
        </p>
        <p style={styles.rulePoint}>
            ⚠️ <span style={styles.highlightText}>Challenge:</span> One wrong answer or timeout ends the game!
        </p>
      </div>
      <button onClick={startGame} style={styles.startButton}>Start Game</button>
    </div>
  );

  const renderGameWonScreen = () => (
    <div style={styles.modalContent}>
      <h1 style={styles.title}>🎉 Congratulations! 🎉</h1>
      <p style={styles.finalScore}>You completed all {TOTAL_ROUNDS} rounds!</p>
      <div style={styles.buttonGroup}>
        <button onClick={startGame} style={styles.startButton}>Play Again</button>
        <button onClick={exitToMenu} style={{...styles.startButton, ...styles.exitButton}}>Exit</button>
      </div>
    </div>
  );

  const renderRoundFailedScreen = () => (
    <div style={styles.modalContent}>
      <h1 style={styles.title}>😭 Round Failed! 😭</h1>
      <p style={styles.finalScore}>You failed on round {currentRound}.</p>
      <div style={styles.buttonGroup}>
        <button onClick={startGame} style={{...styles.startButton, backgroundColor: '#FF851B'}}>Retry</button>
        <button onClick={exitToMenu} style={{...styles.startButton, ...styles.exitButton}}>Exit</button>
      </div>
    </div>
  );
  
  const renderGameScreen = () => {
    const timeForThisRound = getTimeForRound(currentRound);
    return (
    <>
      <div style={styles.header}>
        <div style={styles.stat}>Round: {currentRound} / {TOTAL_ROUNDS}</div>
        <div style={styles.stat}>Time Limit: {timeForThisRound.toFixed(1)}s</div>
      </div>
      <div style={styles.timeBarContainer}>
        <div style={{...styles.timeBar, width: `${(timeLeft / timeForThisRound) * 100}%`}}></div>
      </div>
      <div style={styles.wordContainer}>
        <span style={{ ...styles.word, color: colorMap[currentColor.name] }}>{currentWord.name}</span>
      </div>
      <div style={styles.buttons}>
        {answerOptions.map((color) => {
          const isWhite = color.name === 'White';
          const isDark = ['Black', 'Blue', 'Purple', 'Brown'].includes(color.name);
          return (
            <button
              key={color.name}
              onClick={() => handleAnswer(color)}
              style={{
                ...styles.button,
                backgroundColor: color.hex,
                color: isWhite ? '#000' : '#FFF',
                border: isWhite ? '2px solid #ccc' : '2px solid transparent',
                textShadow: isDark || isWhite ? 'none' : '1px 1px 2px rgba(0,0,0,0.5)',
              }}
            >
              {color.name}
            </button>
          );
        })}
      </div>
    </>
    );
  };

  return (
    <div style={styles.container}>
      {gameState === 'welcome' && renderWelcomeScreen()}
      {gameState === 'playing' && currentWord && renderGameScreen()}
      {gameState === 'game-won' && renderGameWonScreen()}
      {gameState === 'round-failed' && renderRoundFailedScreen()}
    </div>
  );
};

const getStyles = () => ({
    container: { fontFamily: "'Poppins', sans-serif", backgroundColor: '#1a1a2e', color: '#f0f0f0', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '1rem', textAlign: 'center', boxSizing: 'border-box' },
    modalContent: { position: 'relative', backgroundColor: 'rgba(255, 255, 255, 0.1)', padding: '2rem 3rem', borderRadius: '20px', maxWidth: '600px', width: '90%', textAlign: 'center', boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.37)', backdropFilter: 'blur(4px)', border: '1px solid rgba(255, 255, 255, 0.18)', },
    closeButton: { position: 'absolute', top: '10px', right: '15px', textDecoration:'none',background: 'transparent', border: 'none', color: 'red', fontSize: '3rem', cursor: 'pointer', lineHeight: 1, opacity: 0.9 },
    title: { fontSize: '2.5rem', marginBottom: '1rem' },
    finalScore: { fontSize: '1.8rem', margin: '2rem 0', fontWeight: 'bold' },
    header: { width: '100%', maxWidth: '700px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' },
    stat: { fontSize: '1.5rem', fontWeight: '600', backgroundColor: 'rgba(0,0,0,0.2)', padding: '0.5rem 1rem', borderRadius: '10px', minWidth: '120px' },
    timeBarContainer: { width: '100%', maxWidth: '700px', height: '10px', backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: '5px', marginBottom: '1.5rem', overflow: 'hidden' },
    timeBar: { height: '100%', backgroundColor: '#2ECC40', borderRadius: '5px', transition: 'width 0.05s linear' },
    wordContainer: { marginBottom: '2rem', minHeight: '80px' },
    word: { fontSize: '4rem', fontWeight: 'bold', textShadow: '3px 3px 6px rgba(0,0,0,0.5)' },
    buttons: { display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '0.75rem', width: '100%', maxWidth: '700px' },
    button: { padding: '1.2rem 0.5rem', fontSize: '1.1rem', fontWeight: 'bold', border: 'none', borderRadius: '10px', cursor: 'pointer', transition: 'transform 0.1s ease' },
    startButton: { marginTop: '1.5rem', padding: '1rem 2.5rem', fontSize: '1.4rem', backgroundColor: '#2ECC40', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold' },
    exitButton: { backgroundColor: '#FF4136' },
    buttonGroup: { display: 'flex', justifyContent: 'center', gap: '1rem' },
    rulesContainer: { textAlign: 'left', margin: '2rem 0', backgroundColor: 'rgba(0,0,0,0.2)', padding: '1rem 1.5rem', borderRadius: '10px' },
    rulePoint: { fontSize: '1.1rem', margin: '0.5rem 0', lineHeight: '1.5' },
    highlightText: { fontWeight: 'bold', color: '#FFDC00' }, 
});

export default StroopEffectGame;