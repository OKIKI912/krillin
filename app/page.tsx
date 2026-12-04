"use client";

import { useEffect, useState } from "react";

type RecentMeeting = { title: string; room: string; date: string };

function makeRoom() {
  return "sync-" + Math.random().toString(36).slice(2, 8);
}

export default function Home() {
  const [title, setTitle] = useState("Team catch-up");
  const [duration, setDuration] = useState("30");
  const [recent, setRecent] = useState<RecentMeeting[]>([]);
  const [copied, setCopied] = useState("");
  const [created, setCreated] = useState<{room: string; url: string; title: string} | null>(null);

  useEffect(() => {
    try { setRecent(JSON.parse(localStorage.getItem("krillin-recent") || "[]")); } catch {}
  }, []);

  function createMeeting() {
    const room = makeRoom();
    const meetingTitle = title.trim() || "Untitled meeting";
    const item = { title: meetingTitle, room, date: new Date().toLocaleString() };
    const updated = [item, ...recent].slice(0, 5);
    localStorage.setItem("krillin-recent", JSON.stringify(updated));
    localStorage.setItem("krillin-duration-" + room, duration);
    setCreated({ room, title: meetingTitle, url: `${window.location.origin}/meeting/${room}?title=${encodeURIComponent(meetingTitle)}&duration=${duration}` });
  }

  async function copyLink(room: string) {
    const url = `${window.location.origin}/meeting/${room}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(room);
      setTimeout(() => setCopied(""), 1800);
    } catch { window.prompt("Copy this meeting link:", url); }
  }

  return (
    <main>
      <nav className="nav wrap">
        <a className="brand" href="#"><span className="brand-mark">K</span> krillin<span className="brand-by">by Krillin</span></a>
        <div className="nav-right"><span className="status-dot" /> Early access</div>
      </nav>

      <section className="hero wrap">
        <div className="hero-copy">
          <div className="eyebrow"><span /> THE SMARTER WAY TO MEET</div>
          <h1>Meet with purpose.<br/><em>Leave with progress.</em></h1>
          <p className="hero-text">Video meetings, intelligent time management and AI-powered meeting notes — together in one workspace.</p>
          <div className="hero-pills"><span>✦ AI meeting notes</span><span>◷ Smart time limits</span><span>↗ Clear action points</span></div>
        </div>

        <div className="create-card">
          <div className="card-top"><div><div className="card-kicker">GET STARTED</div><h2>Create a meeting</h2></div><div className="video-icon">▣</div></div>
          <label htmlFor="meeting-title">Meeting name</label>
          <input id="meeting-title" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Project planning" />
          <label htmlFor="duration">Scheduled duration</label>
          <select id="duration" value={duration} onChange={e => setDuration(e.target.value)}>
            <option value="15">15 minutes</option><option value="30">30 minutes</option><option value="45">45 minutes</option><option value="60">1 hour</option><option value="90">1 hour 30 minutes</option><option value="120">2 hours</option><option value="180">3 hours</option><option value="120">2 hours</option><option value="180">3 hours</option>
          </select>
          <button className="primary-btn" onClick={createMeeting}>Create meeting <span>→</span></button>
          {created && <div className="invite-box">
            <strong>Your meeting link is ready!</strong>
            <input readOnly value={created.url} />
            <button className="secondary-btn" onClick={() => copyLink(created.room)}>Copy invitation link</button>
            <a className="open-link" href={created.url}>Enter meeting →</a>
          </div>}
          <p className="secure-note">No account needed for this early prototype.</p>
        </div>
      </section>

      <section className="feature-strip wrap">
        <div><b>01</b><span><strong>Meet</strong><small>Join by sharing one link</small></span></div>
        <div><b>02</b><span><strong>Stay on track</strong><small>Know how much time is left</small></span></div>
        <div><b>03</b><span><strong>Move forward</strong><small>Turn discussions into actions</small></span></div>
      </section>

      <section className="recent wrap">
        <div className="section-heading"><div><div className="card-kicker">YOUR WORKSPACE</div><h2>Recent meetings</h2></div><span className="muted">Saved on this device</span></div>
        {recent.length === 0 ? <div className="empty-state"><div className="empty-icon">◷</div><strong>Your meetings will appear here</strong><p>Create your first meeting to get started.</p></div> :
          <div className="meeting-list">{recent.map(m => <div className="meeting-row" key={m.room}><div className="meeting-symbol">▣</div><div className="meeting-info"><strong>{m.title}</strong><small>{m.date} · {m.room}</small></div><button className="secondary-btn" onClick={() => copyLink(m.room)}>{copied === m.room ? "Copied!" : "Copy link"}</button><a className="open-link" href={`/meeting/${m.room}?title=${encodeURIComponent(m.title)}`}>Open →</a></div>)}</div>
        }
      </section>
      <footer className="footer wrap"><span>krillin <b>by Krillin</b></span><span>Meet better. Work smarter.</span><span>Prototype v0.1</span></footer>
    </main>
  );
}
