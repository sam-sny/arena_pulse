'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';

type Phase = 'ready' | 'playing' | 'results';

type Question = {
  prompt: string;
  answers: string[];
  correct: number;
};

type DisplayQuestion = Omit<Question, 'answers' | 'correct'> & {
  answers: string[];
  correct: number;
};

const QUESTIONS: Question[] = [
  { prompt: 'Which JetBrains tool is built for game development with Unity and Unreal Engine?', answers: ['Rider', 'PyCharm', 'GoLand', 'WebStorm'], correct: 0 },
  { prompt: 'What does FPS measure in a game?', answers: ['Frames per second', 'Fire power score', 'Final player state', 'Fast pause speed'], correct: 0 },
  { prompt: 'Which term describes an unfair advantage gained outside normal play?', answers: ['Checkpoint', 'Cheating', 'Spectating', 'Camping'], correct: 1 },
  { prompt: 'In a team match, what is the usual role of a support player?', answers: ['Assist teammates', 'Play alone', 'Edit the map', 'Manage the servers'], correct: 0 },
  { prompt: 'What is a checkpoint used for?', answers: ['Save progress', 'Change teams', 'Reset the scoreboard', 'Mute players'], correct: 0 },
  { prompt: 'Which input is typically used to move a character in three dimensions?', answers: ['Keyboard or controller', 'Microphone only', 'Monitor buttons', 'USB cable'], correct: 0 },
  { prompt: 'What does a respawn point allow a player to do?', answers: ['Return after defeat', 'End the match', 'Earn a reward', 'Change graphics'], correct: 0 },
  { prompt: 'Which stat usually measures how quickly a player reacts?', answers: ['Reaction time', 'Server storage', 'Frame size', 'File weight'], correct: 0 },
  { prompt: 'What is the purpose of a tutorial in a game?', answers: ['Teach the controls', 'End the match', 'Rank the player', 'Increase latency'], correct: 0 },
  { prompt: 'Which term describes a match played before the final round?', answers: ['Semifinal', 'Respawn', 'Patch', 'Lobby'], correct: 0 },
];

function shuffleItems<T>(items: T[]): T[] {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

function shuffleQuestions(items: Question[]): DisplayQuestion[] {
  return shuffleItems(items).map((question) => {
    const indexedAnswers = question.answers.map((answer, index) => ({
      answer,
      isCorrect: index === question.correct,
    }));
    const shuffledAnswers = shuffleItems(indexedAnswers);

    return {
      prompt: question.prompt,
      answers: shuffledAnswers.map((item) => item.answer),
      correct: shuffledAnswers.findIndex((item) => item.isCorrect),
    };
  });
}

export default function QuickfirePage() {
  const [phase, setPhase] = useState<Phase>('ready');
  const [timeLeft, setTimeLeft] = useState(30);
  const [questionTime, setQuestionTime] = useState(8);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [questions, setQuestions] = useState<DisplayQuestion[]>(QUESTIONS);
  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [locked, setLocked] = useState(false);
  const advanceTimer = useRef<number | null>(null);

  const clearAdvanceTimer = useCallback(() => {
    if (advanceTimer.current !== null) {
      window.clearTimeout(advanceTimer.current);
      advanceTimer.current = null;
    }
  }, []);

  useEffect(() => clearAdvanceTimer, [clearAdvanceTimer]);

  const finishGame = useCallback(() => {
    clearAdvanceTimer();
    setLocked(true);
    setPhase('results');
  }, [clearAdvanceTimer]);

  const nextQuestion = useCallback(() => {
    setSelectedAnswer(null);
    setLocked(false);

    if (questionIndex >= questions.length - 1) {
      finishGame();
      return;
    }

    setQuestionIndex((value) => value + 1);
    setQuestionTime(8);
  }, [finishGame, questionIndex, questions.length]);

  useEffect(() => {
    if (phase !== 'playing') return;
    const timer = window.setInterval(() => {
      setTimeLeft((current) => {
        if (current <= 1) {
          window.clearInterval(timer);
          setPhase('results');
          setLocked(true);
          return 0;
        }
        return current - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'playing' || locked) return;
    const timer = window.setInterval(() => {
      setQuestionTime((current) => {
        if (current <= 1) {
          window.clearInterval(timer);
          setLocked(true);
          setSelectedAnswer(-1);
          setStreak(0);
          advanceTimer.current = window.setTimeout(nextQuestion, 650);
          return 0;
        }
        return current - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [locked, phase, questionIndex, nextQuestion]);

  const startGame = useCallback(() => {
    clearAdvanceTimer();
    setQuestions(shuffleQuestions(QUESTIONS));
    setPhase('playing');
    setTimeLeft(30);
    setQuestionTime(8);
    setQuestionIndex(0);
    setScore(0);
    setCorrect(0);
    setStreak(0);
    setBestStreak(0);
    setSelectedAnswer(null);
    setLocked(false);
  }, [clearAdvanceTimer]);

  const answerQuestion = (answerIndex: number) => {
    if (phase !== 'playing' || locked) return;

    setLocked(true);
    setSelectedAnswer(answerIndex);

    if (answerIndex === questions[questionIndex].correct) {
      const speedBonus = questionTime * 12;
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setBestStreak((value) => Math.max(value, nextStreak));
      setCorrect((value) => value + 1);
      setScore((value) => value + 100 + speedBonus + nextStreak * 25);
    } else {
      setStreak(0);
    }

    advanceTimer.current = window.setTimeout(nextQuestion, 650);
  };

  const answeredCount = phase === 'results'
    ? Math.min(questionIndex + 1, questions.length)
    : Math.min(questionIndex, questions.length);
  const accuracy = answeredCount ? Math.round((correct / answeredCount) * 100) : 0;
  const currentQuestion = questions[questionIndex];

  return (
    <main className="game-shell quickfire-shell">
      <nav className="game-topbar">
        <Link className="back-link" href="/">← Back to arena</Link>
        <div className="game-brand">ARENA <strong>PULSE</strong></div>
        <div className="live-pill"><span /> Live</div>
      </nav>

      <section className="game-layout">
        <aside className="game-info">
          <p className="eyebrow"><span /> CHALLENGE 03</p>
          <h1>QUICK<br /><em>FIRE</em></h1>
          <p>Answer original arena trivia before the clock expires. Fast answers and streaks earn bonus points.</p>
          {phase === 'playing' ? (
            <div className="game-stats">
              <div><span>TIME</span><strong>{timeLeft}</strong></div>
              <div><span>SCORE</span><strong>{score.toLocaleString()}</strong></div>
              <div><span>STREAK</span><strong>{streak}</strong></div>
            </div>
          ) : (
            <button className="primary-button quickfire-button" onClick={startGame}>
              {phase === 'results' ? 'Play again' : 'Start challenge'} <b>↗</b>
            </button>
          )}
        </aside>

        <div className="arena-board quickfire-board">
          <div className="board-grid" />

          {phase === 'ready' && (
            <motion.div className="phase-card" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="quickfire-preview" aria-hidden="true"><b>Z</b><i /></div>
              <p>30 SECOND CHALLENGE</p>
              <h2>TRIVIA.</h2>
            </motion.div>
          )}

          {phase === 'playing' && currentQuestion && (
            <motion.div
              key={questionIndex}
              className="trivia-panel"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="trivia-head">
                <span>QUESTION {questionIndex + 1}/{questions.length}</span>
                <strong className={questionTime <= 3 ? 'danger' : ''}>{questionTime}s</strong>
              </div>
              <h2>{currentQuestion.prompt}</h2>
              <div className="answer-grid" role="group" aria-label="Answer choices">
                {currentQuestion.answers.map((answer, answerIndex) => {
                  const isCorrect = selectedAnswer !== null && answerIndex === currentQuestion.correct;
                  const isWrong = selectedAnswer === answerIndex && answerIndex !== currentQuestion.correct;
                  return (
                    <button
                      type="button"
                      key={answer}
                      className={`answer-button${isCorrect ? ' correct' : ''}${isWrong ? ' wrong' : ''}`}
                      onClick={() => answerQuestion(answerIndex)}
                      disabled={locked}
                    >
                      <span>{String.fromCharCode(65 + answerIndex)}</span>
                      {answer}
                    </button>
                  );
                })}
              </div>
              <div className="question-progress"><i style={{ width: `${(questionTime / 8) * 100}%` }} /></div>
            </motion.div>
          )}

          {phase === 'results' && (
            <motion.div className="results-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <p>FIRE COMPLETE</p>
              <h2>{score.toLocaleString()}</h2>
              <div className="result-grid">
                <div><span>CORRECT</span><strong>{correct}/{answeredCount}</strong></div>
                <div><span>BEST STREAK</span><strong>{bestStreak}</strong></div>
              </div>
              <small>{accuracy}% ACCURACY</small>
            </motion.div>
          )}
        </div>
      </section>
    </main>
  );
}
