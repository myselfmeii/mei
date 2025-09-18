import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";

const segmentPositions = [
  { id: 0, x: 10, y: 0, width: 40, height: 10 },
  { id: 1, x: 0, y: 10, width: 10, height: 40 },
  { id: 2, x: 50, y: 10, width: 10, height: 40 },
  { id: 3, x: 10, y: 50, width: 40, height: 10 },
  { id: 4, x: 0, y: 60, width: 10, height: 40 },
  { id: 5, x: 50, y: 60, width: 10, height: 40 },
  { id: 6, x: 10, y: 100, width: 40, height: 10 },
];

const characterSegments = {
  0: [0, 1, 2, 4, 5, 6],
  1: [2, 5],
  2: [0, 2, 3, 4, 6],
  3: [0, 2, 3, 5, 6],
  4: [1, 2, 3, 5],
  5: [0, 1, 3, 5, 6],
  6: [0, 1, 3, 4, 5, 6],
  7: [0, 2, 5],
  8: [0, 1, 2, 3, 4, 5, 6],
  9: [0, 1, 2, 3, 5, 6],
};

const levels = [
  { id: 1, equation: "2+3=6", solution: "3+3=6", moves: 1 },
  { id: 2, equation: "6+4=4", solution: "8-4=4", moves: 1 },
  { id: 3, equation: "9-5=9", solution: "8-5=3", moves: 1 },
  { id: 4, equation: "5+7=2", solution: "9-7=2", moves: 1 },
  { id: 5, equation: "6+5=0", solution: "6-6=0", moves: 1 },
];

const CHAR_SPACING = 80;
const VERTICAL_PADDING = 20;

const generateSticksForEquation = (equation) => {
  const sticks = [];
  let offsetX = 20;
  equation.split("").forEach((char, charIndex) => {
    const charIdPrefix = `eq-${charIndex}`;
    if (characterSegments[char]) {
      characterSegments[char].forEach((segId) => {
        const seg = segmentPositions.find((p) => p.id === segId);
        sticks.push({
          ...seg,
          id: `${charIdPrefix}-seg-${segId}`,
          x: seg.x + offsetX,
          y: seg.y + VERTICAL_PADDING,
          originalX: seg.x + offsetX,
          originalY: seg.y + VERTICAL_PADDING,
        });
      });
    } else if (char === "+") {
      sticks.push({
        id: `${charIdPrefix}-plus-h`,
        x: offsetX + 10,
        y: 55,
        width: 40,
        height: 10,
        originalX: offsetX + 10,
        originalY: 55,
      });
      sticks.push({
        id: `${charIdPrefix}-plus-v`,
        x: offsetX + 25,
        y: 40,
        width: 10,
        height: 40,
        originalX: offsetX + 25,
        originalY: 40,
      });
    } else if (char === "-") {
      sticks.push({
        id: `${charIdPrefix}-minus-h`,
        x: offsetX + 10,
        y: 55,
        width: 40,
        height: 10,
        originalX: offsetX + 10,
        originalY: 55,
      });
    } else if (char === "=") {
      sticks.push({
        id: `${charIdPrefix}-eq-t`,
        x: offsetX + 10,
        y: 45,
        width: 40,
        height: 10,
        originalX: offsetX + 10,
        originalY: 45,
      });
      sticks.push({
        id: `${charIdPrefix}-eq-b`,
        x: offsetX + 10,
        y: 65,
        width: 40,
        height: 10,
        originalX: offsetX + 10,
        originalY: 65,
      });
    }
    offsetX += CHAR_SPACING;
  });
  return sticks;
};

const areStickLayoutsIdentical = (layoutA, layoutB) => {
  if (layoutA.length !== layoutB.length) return false;
  const getLayoutSignature = (layout) =>
    layout
      .map(
        (stick) =>
          `${Math.round(stick.x)},${Math.round(stick.y)},${stick.width},${
            stick.height
          }`
      )
      .sort()
      .join("|");
  return getLayoutSignature(layoutA) === getLayoutSignature(layoutB);
};

const Icon = ({ children, size = 24 }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {children}
  </svg>
);
const ArrowLeft = () => (
  <Icon>
    <path d="m12 19-7-7 7-7" />
    <path d="M19 12H5" />
  </Icon>
);
const ArrowRight = () => (
  <Icon>
    <path d="m5 12 7-7 7 7" />
    <path d="M5 12h14" />
  </Icon>
);
const RotateCw = () => (
  <Icon>
    <path d="M21 2v6h-6" />
    <path d="M3 12a9 9 0 0 1 15-6.7L21 8" />
    <path d="M3 22v-6h6" />
    <path d="M21 12a9 9 0 0 1-15 6.7L3 16" />
  </Icon>
);
const Lightbulb = () => (
  <Icon>
    <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
    <path d="M9 18h6" />
    <path d="M10 22h4" />
  </Icon>
);
const Check = () => (
  <Icon size={22}>
    <path d="M20 6 9 17l-5-5" />
  </Icon>
);
const HelpCircle = () => (
  <Icon size={20}>
    <circle cx="12" cy="12" r="10" />
    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
    <path d="M12 17h.01" />
  </Icon>
);

const Button = ({
  onClick,
  disabled,
  children,
  style: customStyle,
  variant = "default",
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isActive, setIsActive] = useState(false);

  const buttonStyles = {
    default: {
      base: { backgroundColor: "#44403c" },
      hover: { backgroundColor: "#57534e" },
    },
    orange: {
      base: { backgroundColor: "#ea580c" },
      hover: { backgroundColor: "#dd6b20" },
    },
    teal: {
      base: { backgroundColor: "#0d9488" },
      hover: { backgroundColor: "#0f766e" },
      transform: "scale(1.05)",
    },
    icon: {
      base: { backgroundColor: "#44403c" },
      hover: { backgroundColor: "#d97706" },
    },
    modal: {
      base: { backgroundColor: "#0d9488" },
      hover: { backgroundColor: "#0f766e" },
    },
    modalGreen: {
      base: { backgroundColor: "#16a34a" },
      hover: { backgroundColor: "#15803d" },
    },
    modalRed: {
      base: { backgroundColor: "#dc2626" },
      hover: { backgroundColor: "#b91c1c" },
    },
    modalOrange: {
      base: { backgroundColor: "#ea580c" },
      hover: { backgroundColor: "#c2410c" },
    },
  };

  const variantStyle = buttonStyles[variant] || buttonStyles.default;

  let style = {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: variant === "icon" ? "8px" : "12px 24px",
    borderRadius: variant === "icon" ? "9999px" : "8px",
    border: "none",
    color: "white",
    cursor: "pointer",
    fontWeight: "600",
    transition: "all 0.2s ease",
    ...variantStyle.base,
    ...customStyle,
  };

  if (disabled) {
    style = { ...style, opacity: 0.5, cursor: "not-allowed" };
  } else {
    if (isHovered) style = { ...style, ...variantStyle.hover };
    if (isActive)
      style = {
        ...style,
        transform: variant === "teal" ? "scale(1.0)" : "scale(0.95)",
      };
  }

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={style}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setIsActive(false);
      }}
      onMouseDown={() => setIsActive(true)}
      onMouseUp={() => setIsActive(false)}
    >
      {children}
    </button>
  );
};

export default function Matchstick() {
  const [currentLevel, setCurrentLevel] = useState(0);
  const [sticks, setSticks] = useState([]);
  const [draggingStick, setDraggingStick] = useState(null);
  const [movesMade, setMovesMade] = useState(0);
  const [gameState, setGameState] = useState("playing");
  const [message, setMessage] = useState({ title: "", body: "" });
  const [isGameStarted, setIsGameStarted] = useState(false);
  const [isRulesModalOpen, setIsRulesModalOpen] = useState(false);

  const levelData = useMemo(() => levels[currentLevel], [currentLevel]);
  const solutionSticks = useMemo(
    () => generateSticksForEquation(levelData.solution),
    [levelData]
  );
  const allPossiblePositions = useMemo(() => {
    const positions = new Set();
    const equationLength = Math.max(
      levelData.equation.length,
      levelData.solution.length
    );
    for (let i = 0; i < equationLength + 2; i++) {
      const zoneX = i * CHAR_SPACING + 20;
      segmentPositions.forEach((p) =>
        positions.add(
          JSON.stringify({
            x: zoneX + p.x,
            y: VERTICAL_PADDING + p.y,
            width: p.width,
            height: p.height,
          })
        )
      );
      positions.add(
        JSON.stringify({ x: zoneX + 10, y: 55, width: 40, height: 10 })
      );
      positions.add(
        JSON.stringify({ x: zoneX + 25, y: 40, width: 10, height: 40 })
      );
      positions.add(
        JSON.stringify({ x: zoneX + 10, y: 45, width: 40, height: 10 })
      );
      positions.add(
        JSON.stringify({ x: zoneX + 10, y: 65, width: 40, height: 10 })
      );
    }
    return Array.from(positions).map((p) => JSON.parse(p));
  }, [levelData]);

  useEffect(() => {
    setSticks(generateSticksForEquation(levelData.equation));
    setMovesMade(0);
    setGameState("playing");
  }, [levelData]);

  useEffect(() => {
    if (!isGameStarted) setIsRulesModalOpen(true);
  }, [isGameStarted]);

  const handleDragStart = (e, stick) => {
    if (gameState !== "playing") return;
    const isMoved = sticks.find((s) => s.id === stick.id)?.moved;
    if (movesMade >= levelData.moves && !isMoved) return;
    if (!isMoved) setMovesMade((prev) => prev + 1);
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    setDraggingStick({
      id: stick.id,
      offsetX: clientX - stick.x,
      offsetY: clientY - stick.y,
    });
  };

  const handleDragMove = (e) => {
    if (!draggingStick) return;
    e.preventDefault();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const newX = clientX - draggingStick.offsetX;
    const newY = clientY - draggingStick.offsetY;
    setSticks((prevSticks) =>
      prevSticks.map((s) =>
        s.id === draggingStick.id ? { ...s, x: newX, y: newY } : s
      )
    );
  };

  const handleDragEnd = () => {
    if (!draggingStick) return;
    const draggedStick = sticks.find((s) => s.id === draggingStick.id);
    if (!draggedStick) {
      setDraggingStick(null);
      return;
    }
    let closestPos = null;
    let minDist = Infinity;
    allPossiblePositions.forEach((pos) => {
      if (
        pos.width === draggedStick.width &&
        pos.height === draggedStick.height
      ) {
        const dist = Math.hypot(draggedStick.x - pos.x, draggedStick.y - pos.y);
        if (dist < minDist) {
          minDist = dist;
          closestPos = pos;
        }
      }
    });
    setSticks((prevSticks) =>
      prevSticks.map((s) => {
        if (s.id === draggingStick.id) {
          const updatedStick = { ...s, moved: true };
          if (closestPos && minDist < 50) {
            updatedStick.x = closestPos.x;
            updatedStick.y = closestPos.y;
          }
          return updatedStick;
        }
        return s;
      })
    );
    setDraggingStick(null);
  };

  const handleReset = () => {
    setSticks(generateSticksForEquation(levelData.equation));
    setMovesMade(0);
    setGameState("playing");
  };

  const handleCheck = () => {
    if (areStickLayoutsIdentical(sticks, solutionSticks)) {
      if (currentLevel === levels.length - 1) {
        setGameState("game_over");
      } else {
        setGameState("success");
        setMessage({
          title: "Correct!",
          body: "You solved the puzzle. Well done!",
        });
      }
    } else {
      setGameState("failure");
      setMessage({
        title: "Not Quite!",
        body: "That's not the correct solution. Give it another try!",
      });
    }
  };

  const handleRevealAnswer = () => {
    setGameState("showing_answer");
    setMessage({
      title: "Answer",
      body: `The solution is: ${levelData.solution}`,
    });
    setSticks(solutionSticks);
  };

  const goToLevel = (levelIndex) => {
    setCurrentLevel(Math.max(0, Math.min(levels.length - 1, levelIndex)));
  };

  const closeModal = () => {
    if (gameState === "success") {
      goToLevel(currentLevel + 1);
    } else if (gameState === "failure") {
      handleReset();
    } else {
      setGameState("playing");
    }
  };

  const handleStartGame = () => {
    setIsRulesModalOpen(false);
    setIsGameStarted(true);
  };

  const handlePlayAgain = () => {
    setCurrentLevel(0);
    setIsGameStarted(false);
  };

  const styles = {
    mainContainer: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      minHeight: "100vh",
      backgroundColor: "#1c1917",
      color: "white",
      fontFamily: "sans-serif",
      padding: "16px",
      backgroundImage: "radial-gradient(ellipse at top, #292524, #1c1917)",
    },
    header: { textAlign: "center", marginBottom: "24px" },
    title: {
      fontSize: "2.5rem",
      fontWeight: "bold",
      color: "#f59e0b",
      letterSpacing: "0.025em",
    },
    subtitle: { color: "#d6d3d1", marginTop: "8px", fontSize: "1.125rem" },
    gameWrapper: { width: "100%", maxWidth: "896px", margin: "0 auto" },
    gameBoard: {
      backgroundColor: "rgba(41, 37, 36, 0.6)",
      borderRadius: "12px",
      boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.4)",
      padding: "32px",
      border: "1px solid rgba(0, 0, 0, 0.1)",
    },
    levelHeader: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: "16px",
    },
    levelText: { textAlign: "center", fontSize: "1.5rem", fontWeight: "600" },
    movesText: { color: "#a8a29e" },
    gameArea: {
      position: "relative",
      width: "100%",
      height: "224px",
      backgroundColor: "rgba(0, 0, 0, 0.5)",
      borderRadius: "8px",
      overflow: "hidden",
      touchAction: "none",
      boxShadow: "inset 0 4px 10px rgba(0,0,0,0.5)",
    },
    buttonContainer: {
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      flexWrap: "wrap",
      gap: "16px",
      marginTop: "24px",
    },
    modalOverlay: {
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: "rgba(0, 0, 0, 0.7)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 50,
      padding: "16px",
    },
    modalContent: {
      padding: "32px",
      borderRadius: "12px",
      boxShadow:
        "0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04)",
      width: "100%",
      maxWidth: "448px",
      backgroundColor: "#292524",
    },
    rulesList: {
      color: "#d6d3d1",
      marginBottom: "24px",
      listStylePosition: "inside",
      paddingLeft: "8px",
    },
    rulesListItem: { marginBottom: "8px" },
    helpButton: {
      position: "absolute",
      bottom: "8px",
      right: "8px",
      padding: "8px",
      color: "#a8a29e",
      background: "none",
      border: "none",
      cursor: "pointer",
    },
  };
  const navigate = useNavigate();

  const handleExit = () => {
    navigate("/");
  };

  return (
    <div style={styles.mainContainer}>
      <div style={styles.gameWrapper}>
        <header style={styles.header}>
          <h1 style={styles.title}>Matchstick Puzzle</h1>
          <p style={styles.subtitle}>
            Move{" "}
            <span style={{ fontWeight: "bold", color: "#fbbf24" }}>
              {levelData.moves}
            </span>{" "}
            matchstick{levelData.moves > 1 ? "s" : ""} to solve the equation.
          </p>
        </header>

        <div style={styles.gameBoard}>
          <div style={styles.levelHeader}>
            <Button
              onClick={() => goToLevel(currentLevel - 1)}
              disabled={currentLevel === 0}
              variant="icon"
            >
              <ArrowLeft />
            </Button>
            <div style={styles.levelText}>
              <h2>Level {levelData.id}</h2>
              <p style={styles.movesText}>
                Moves Made: {movesMade}/{levelData.moves}
              </p>
            </div>
            <Button
              style={{ visibility: "hidden", PointerEvents: "none" }}
              onClick={() => goToLevel(currentLevel + 1)}
              disabled={currentLevel === levels.length - 1}
              variant="icon"
            >
              <ArrowRight />
            </Button>
          </div>

          <div
            style={styles.gameArea}
            onMouseMove={handleDragMove}
            onMouseUp={handleDragEnd}
            onMouseLeave={handleDragEnd}
            onTouchMove={handleDragMove}
            onTouchEnd={handleDragEnd}
          >
            {isGameStarted &&
              sticks.map((stick) => {
                const stickStyle = {
                  position: "absolute",
                  transform: `translate(${stick.x}px, ${stick.y}px)`,
                  width: stick.width,
                  height: stick.height,
                  backgroundImage:
                    "linear-gradient(to top, #c2410c, #ea580c, #fb923c)",
                  borderRadius: "3px",
                  cursor: "grab",
                  boxShadow: "0 2px 4px rgba(0,0,0,0.5)",
                  transition:
                    draggingStick?.id === stick.id ||
                    gameState === "showing_answer"
                      ? "none"
                      : "transform 0.2s ease, box-shadow 0.2s ease",
                  zIndex: draggingStick?.id === stick.id ? 10 : 1,
                };
                if (draggingStick?.id === stick.id) {
                  stickStyle.cursor = "grabbing";
                  stickStyle.boxShadow = "0 10px 30px rgba(251, 146, 60, 0.5)";
                }
                return (
                  <div
                    key={stick.id}
                    style={stickStyle}
                    onMouseDown={(e) => handleDragStart(e, stick)}
                    onTouchStart={(e) => handleDragStart(e, stick)}
                  />
                );
              })}
            <button
              onClick={() => setIsRulesModalOpen(true)}
              style={styles.helpButton}
            >
              <HelpCircle />
            </button>
          </div>

          <div style={styles.buttonContainer}>
            <Button onClick={handleReset}>
              <RotateCw /> Reset
            </Button>
            {/* <Button onClick={handleRevealAnswer} variant="orange">
              <Lightbulb /> Answer
            </Button> */}
            <Button onClick={handleExit} variant="orange">
              Exit
            </Button>

            <Button onClick={handleCheck} variant="teal">
              <Check /> Check
            </Button>
          </div>
        </div>
      </div>

      {isRulesModalOpen && (
        <div style={styles.modalOverlay}>
          <div
            style={{ ...styles.modalContent, borderTop: "4px solid #f59e0b" }}
          >
            <h3
              style={{
                fontSize: "1.875rem",
                fontWeight: "bold",
                marginBottom: "16px",
                color: "#f59e0b",
              }}
            >
              How to Play
            </h3>
            <ul style={styles.rulesList}>
              <li style={styles.rulesListItem}>
                The goal is to fix the incorrect mathematical equation.
              </li>
              <li style={styles.rulesListItem}>
               Make exactly one move to solve the levels
              </li>
              <li style={styles.rulesListItem}>
                Drag and drop a matchstick to a new valid position.
              </li>
              <li style={styles.rulesListItem}>
                Click "Check" to see if your solution is correct.
              </li>
              <li style={styles.rulesListItem}>
               You can click 'Reset' to try the current level again
              </li>
            </ul>
            <div style={{ display: "flex", gap: "12px" }}>
              <Button
                onClick={handleStartGame}
                variant="modal"
                style={{ width: "100%" }}
              >
                {isGameStarted ? "Close" : "Start Game"}
              </Button>

              <a
                href="/"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                  padding: "12px 24px",
                  borderRadius: "8px",
                  border: "none",
                  color: "white",
                  backgroundColor: "#dc2626",
                  cursor: "pointer",
                  fontWeight: 600,
                  fontSize: "0.9rem",
                  width: "100%",
                  transition: "background-color 0.2s ease, transform 0.1s ease",
                  textDecoration: "none",
                }}
              >
                Exit Game
              </a>
            </div>
          </div>
        </div>
      )}

      {isGameStarted &&
        (gameState === "success" ||
          gameState === "failure" ||
          gameState === "showing_answer") && (
          <div style={styles.modalOverlay} onClick={closeModal}>
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                ...styles.modalContent,
                textAlign: "center",
                borderTop: `4px solid ${
                  gameState === "success"
                    ? "#22c55e"
                    : gameState === "failure"
                    ? "#ef4444"
                    : "#f59e0b"
                }`,
              }}
            >
              <h3
                style={{
                  fontSize: "2.25rem",
                  fontWeight: "bold",
                  marginBottom: "12px",
                  color: `${
                    gameState === "success"
                      ? "#4ade80"
                      : gameState === "failure"
                      ? "#f87171"
                      : "#fb923c"
                  }`,
                }}
              >
                {message.title}
              </h3>
              <p style={{ color: "#d6d3d1", marginBottom: "24px" }}>
                {message.body}
              </p>
              <Button
                onClick={closeModal}
                style={{ width: "100%" }}
                variant={
                  gameState === "success"
                    ? "modalGreen"
                    : gameState === "failure"
                    ? "modalRed"
                    : "modalOrange"
                }
              >
                {gameState === "success" && currentLevel < levels.length - 1
                  ? "Next Level"
                  : "Close"}
              </Button>
            </div>
          </div>
        )}

      {gameState === "game_over" && (
        <div style={styles.modalOverlay}>
          <div
            style={{
              ...styles.modalContent,
              textAlign: "center",
              borderTop: "4px solid #14b8a6",
            }}
          >
            <h3
              style={{
                fontSize: "2.25rem",
                fontWeight: "bold",
                marginBottom: "16px",
                color: "#2dd4bf",
              }}
            >
              Congratulations!
            </h3>
            <p
              style={{
                color: "#d6d3d1",
                marginBottom: "24px",
                fontSize: "1.125rem",
              }}
            >
              You've completed all the puzzles!
            </p>

            <div style={{ display: "flex", gap: "12px" }}>
              <Button
                onClick={handlePlayAgain}
                variant="modal"
                style={{ width: "100%" }}
              >
                Play Again
              </Button>

              <a
                href="/"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                  padding: "12px 24px",
                  borderRadius: "8px",
                  border: "none",
                  color: "white",
                  backgroundColor: "#dc2626",
                  cursor: "pointer",
                  fontWeight: 600,
                  fontSize: "0.9rem",
                  width: "100%",
                  transition: "background-color 0.2s ease, transform 0.1s ease",
                  textDecoration: "none",
                }}
              >
                Exit Game
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
