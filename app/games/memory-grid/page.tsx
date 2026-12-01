'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';

type Phase = 'ready' | 'showing' | 'recall' | 'results';

const GRID_SIZE = 16;

export default function MemoryGridPage() {
  const [phase, setPhase] = useState<Phase>('ready');
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [sequence, setSequence] = useState<number[]>([]);
  const [activeCell, setActiveCell] = useState<number | null>(null);
  const [inputIndex, setInputIndex] = useState(0);
  const [selectedCells, setSelectedCells] = useState<number[]>([]);
  const [wrongCell, setWrongCell] = useState<number | null>(null);
  const [correctSelections, setCorrectSelections] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [flashIndex, setFlashIndex] = useState(0);
  const timers = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const createSequence = useCallback((length: number) => {
    const next: number[] = [];
    let previous = -1;

    for (let i = 0; i < length; i += 1) {
      let cell = Math.floor(Math.random() * GRID_SIZE);
      while (cell === previous) cell = Math.floor(Math.random() * GRID_SIZE);
      next.push(cell);
      previous = cell;
    }

    return next;
  }, []);

  const playSequence = useCallback((nextSequence: number[]) => {
    clearTimers();
    setPhase('showing');
    setActiveCell(null);
    setSelectedCells([]);
    setWrongCell(null);
    setInputIndex(0);
    setFlashIndex(0);

    nextSequence.forEach((cell, index) => {
      const start = 450 + index * 750;
      timers.current.push(window.setTimeout(() => {
        setActiveCell(cell);
        setFlashIndex(index + 1);
      }, start));
      timers.current.push(window.setTimeout(() => setActiveCell(null), start + 500));
    });

    timers.current.push(
      window.setTimeout(() => {
        setActiveCell(null);
        setFlashIndex(0);
        setPhase('recall');
      }, 450 + nextSequence.length * 750),
    );
  }, [clearTimers]);

  const startGame = useCallback(() => {
    clearTimers();
    const nextSequence = createSequence(3);
    setLevel(1);
    setScore(0);
    setStreak(0);
    setSequence(nextSequence);
    setCorrectSelections(0);
    setMistakes(0);
    playSequence(nextSequence);
  }, [clearTimers, createSequence, playSequence]);

  const finishGame = useCallback(() => {
    clearTimers();
    setPhase('results');
  }, [clearTimers]);

  const selectCell = (cell: number) => {
    if (phase !== 'recall') return;

    if (cell !== sequence[inputIndex]) {
      setWrongCell(cell);
      setMistakes((value) => value + 1);
      setStreak(0);
      timers.current.push(window.setTimeout(finishGame, 450));
      return;
    }

    const nextInputIndex = inputIndex + 1;
    setCorrectSelections((value) => value + 1);
    setSelectedCells((value) => [...value, cell]);
    setInputIndex(nextInputIndex);

    if (nextInputIndex === sequence.length) {
      const nextLevel = level + 1;
      const nextScore = score + sequence.length * 100 + level * 50;
      setScore(nextScore);
      setStreak((value) => value + 1);

      if (level >= 8) {
        timers.current.push(window.setTimeout(finishGame, 650));
        return;
      }

      timers.current.push(
        window.setTimeout(() => {
          setLevel(nextLevel);
          const nextSequence = createSequence(Math.min(3 + nextLevel - 1, 10));
          setSequence(nextSequence);
          playSequence(nextSequence);
        }, 700),
      );
    }
  };

  const attempts = correctSelections + mistakes;
  const accuracy = attempts ? Math.round((correctSelections / attempts) * 100) : 0;

  return (
    <main className="game-shell memory-shell">
      <nav className="game-topbar">
        <Link className="back-link" href="/">← Back to arena</Link>
        <div className="game-brand">ARENA <strong>PULSE</strong></div>
        <div className="live-pill"><span /> Live</div>
      </nav>

      <section className="game-layout">
        <aside className="game-info">
          <p className="eyebrow"><span /> CHALLENGE 02</p>
          <h1>MEMORY<br /><em>GRID</em></h1>
          <p>Watch the pattern, then repeat it in exact order. The grid grows tougher every round.</p>
          {phase !== 'ready' && (
            <div className="game-stats">
              <div><span>LEVEL</span><strong>{level}</strong></div>
              <div><span>SCORE</span><strong>{score.toLocaleString()}</strong></div>
              <div><span>STREAK</span><strong>{streak}</strong></div>
            </div>
          )}
          {phase === 'ready' && (
            <button className="primary-button memory-button" onClick={startGame}>Start challenge <b>↗</b></button>
          )}
          {phase === 'results' && (
            <button className="primary-button memory-button" onClick={startGame}>Play again <b>↗</b></button>
          )}
        </aside>

        <div className="arena-board memory-board">
          <div className="board-grid" />

          {phase === 'ready' && (
            <motion.div className="phase-card" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="memory-preview" aria-hidden="true">
                {Array.from({ length: 9 }, (_, index) => <i key={index} className={index === 1 || index === 6 ? 'lit' : ''} />)}
              </div>
              <p>PATTERN CHALLENGE</p>
              <h2>FOCUS.</h2>
            </motion.div>
          )}

          {(phase === 'showing' || phase === 'recall') && (
            <>
              <div className="memory-status">
                <span>{phase === 'showing' ? 'MEMORIZE THE PATTERN' : 'REPEAT THE PATTERN'}</span>
                <strong>{phase === 'showing' ? flashIndex : inputIndex}/{sequence.length}</strong>
              </div>
              <div className="memory-grid" role="grid" aria-label="Memory grid">
                {Array.from({ length: GRID_SIZE }, (_, cell) => {
                  const isActive = activeCell === cell;
                  const isSelected = selectedCells.includes(cell);
                  const isWrong = wrongCell === cell;
                  return (
                    <button
                      key={cell}
                      type="button"
                      role="gridcell"
                      className={`memory-cell${isActive ? ' active' : ''}${isSelected ? ' selected' : ''}${isWrong ? ' wrong' : ''}`}
                      onClick={() => selectCell(cell)}
                      disabled={phase !== 'recall'}
                      aria-label={`Grid cell ${cell + 1}`}
                    />
                  );
                })}
              </div>
            </>
          )}

          {phase === 'results' && (
            <motion.div className="results-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <p>GRID COMPLETE</p>
              <h2>{score.toLocaleString()}</h2>
              <div className="result-grid">
                <div><span>LEVEL REACHED</span><strong>{level}</strong></div>
                <div><span>ACCURACY</span><strong>{accuracy}%</strong></div>
              </div>
              <small>{streak} ROUND STREAK</small>
            </motion.div>
          )}
        </div>
      </section>
    </main>
  );
}
