import Link from "next/link";

const games = [
  { number: "01", title: "Reflex Rush", detail: "Reaction / Speed", href: "/games/reflex-rush", tone: "cyan", live: true },
  { number: "02", title: "Memory Grid", detail: "Pattern / Recall", href: "/games/memory-grid", tone: "violet", live: true },
  { number: "03", title: "Quickfire", detail: "Original Arena Trivia", href: "/games/quickfire", tone: "amber", live: true },
];

export default function Home() {
  return (
    <main className="arena-shell">
      <nav className="topbar" aria-label="Primary navigation">
        <Link className="brand" href="/" aria-label="Arena Pulse home">
          <span className="brand-mark"><span /></span>
          <span>ARENA <strong>PULSE</strong></span>
        </Link>
        <div className="nav-links">
          <Link className="active" href="/">Games</Link>
          <Link href="#leaderboard">Leaderboard</Link>
        </div>
        <div className="status"><span /> Live arena</div>
      </nav>

      <section className="hero">
        <div>
          <p className="eyebrow"><span /> EVENT 01 / SEASON ONE</p>
          <h1>ENTER THE<br /><em>ARENA.</em></h1>
        </div>
        <p className="hero-copy">Three challenges. One pulse. Test your reflexes, memory, and gaming knowledge against the crowd.</p>
      </section>

      <section className="game-grid" aria-label="Available games">
        {games.map((game) => (
          <Link key={game.number} href={game.href} className={`game-card ${game.tone}`}>
            <div className="card-head">
              <span>CHALLENGE {game.number}</span>
              {game.live ? <b>Live</b> : <b className="soon">Soon</b>}
            </div>
            <div className="game-visual" aria-hidden="true">
              {game.tone === "cyan" && <><i className="ring ring-a" /><i className="ring ring-b" /><i className="target-dot" /></>}
              {game.tone === "violet" && <div className="memory-icon"><i /><i /><i /><i /><i /><i /><i /><i /><i /></div>}
              {game.tone === "amber" && <div className="bolt-icon">Z</div>}
            </div>
            <div className="card-foot">
              <div><h2>{game.title}</h2><p>{game.detail}</p></div>
              <span className="arrow">+</span>
            </div>
          </Link>
        ))}
      </section>

      <footer id="leaderboard">
        <span>ARENA PULSE / 2026</span>
        <span>GLOBAL LEADERBOARD <strong>-</strong></span>
      </footer>
    </main>
  );
}
