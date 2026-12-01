'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

type Phase = 'ready' | 'playing' | 'results';

export default function ReflexRushPage() {
  const [phase, setPhase] = useState<Phase>('ready');
  const [timeLeft, setTimeLeft] = useState(30);
  const [score, setScore] = useState(0);
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);
  const [target, setTarget] = useState({ x: 50, y: 50, key: 0 });
  const [reaction, setReaction] = useState<number | null>(null);
  const [reactionTotal, setReactionTotal] = useState(0);
  const spawnedAt = useRef(0);

  const spawnTarget = useCallback(() => {
    const pad = 10;
    setTarget({
      x: pad + Math.random() * (100 - pad * 2),
      y: pad + Math.random() * (100 - pad * 2),
      key: Date.now(),
    });
    spawnedAt.current = performance.now();
  }, []);

  const startGame = useCallback(() => {
    setScore(0);
    setHits(0);
    setMisses(0);
    setReaction(null);
    setReactionTotal(0);
    setTimeLeft(30);
    setPhase('playing');
    spawnTarget();
  }, [spawnTarget]);

  useEffect(() => {
    if (phase !== 'playing') return;
    const timer = window.setInterval(() => {
      setTimeLeft((current) => {
        if (current <= 1) {
          window.clearInterval(timer);
          setPhase('results');
          return 0;
        }
        return current - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  const hitTarget = (event: React.MouseEvent) => {
    event.stopPropagation();
    const elapsed = Math.round(performance.now() - spawnedAt.current);
    setReaction(elapsed);
    setReactionTotal((value) => value + elapsed);
    setHits((value) => value + 1);
    setScore((value) => value + Math.max(100, 700 - elapsed * 2));
    spawnTarget();
  };

  const registerMiss = () => {
    if (phase !== 'playing') return;
    setMisses((value) => value + 1);
    setScore((value) => Math.max(0, value - 75));
  };

  const average = hits ? Math.round(reactionTotal / hits) : 0;

  const accuracy = hits + misses ? Math.round((hits / (hits + misses)) * 100) : 0;

  return (
    <main className="game-shell">
      <nav className="game-topbar">
        <Link className="back-link" href="/">← Back to arena</Link>
        <div className="game-brand">ARENA <strong>PULSE</strong></div>
        <div className="live-pill"><span /> Live</div>
      </nav>

      <section className="game-layout">
        <aside className="game-info">
          <p className="eyebrow"><span /> CHALLENGE 01</p>
          <h1>REFLEX<br /><em>RUSH</em></h1>
          <p>Hit every pulse before it disappears. Faster reactions earn a bigger score.</p>
          {phase === 'playing' ? (
            <div className="game-stats">
              <div><span>TIME</span><strong>{timeLeft}</strong></div>
              <div><span>SCORE</span><strong>{score.toLocaleString()}</strong></div>
              <div><span>HITS</span><strong>{hits}</strong></div>
            </div>
          ) : (
            <button className="primary-button" onClick={startGame}>{phase === 'results' ? 'Play again' : 'Start challenge'} <b>↗</b></button>
          )}
        </aside>

        <div className="arena-board" onClick={registerMiss}>
          <div className="board-grid" />
          {phase === 'ready' && (
            <div className="phase-card">
              <div className="pulse-preview"><i /><b /></div>
              <p>30 SECOND CHALLENGE</p>
              <h2>READY?</h2>
            </div>
          )}

          {phase === 'playing' && (
            <AnimatePresence>
              <motion.button
                key={target.key}
                className="target"
                style={{ left: `${target.x}%`, top: `${target.y}%` }}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 1.6, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 24 }}
                onClick={hitTarget}
                aria-label="Hit target"
              ><span /></motion.button>
            </AnimatePresence>
          )}

          {phase === 'results' && (
            <motion.div className="results-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <p>RUN COMPLETE</p>
              <h2>{score.toLocaleString()}</h2>
              <div className="result-grid">
                <div><span>AVG. REACTION</span><strong>{average} ms</strong></div>
                <div><span>ACCURACY</span><strong>{accuracy}%</strong></div>
              </div>
              {reaction && <small>LAST SIGNAL {reaction} ms</small>}
            </motion.div>
          )}
        </div>
      </section>
    </main>
  );
}
