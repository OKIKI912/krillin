"use client";
import { useEffect, useMemo, useRef, useState } from "react";

import {
  LiveKitRoom,
  ParticipantTile,
  ControlBar,
  RoomAudioRenderer,
  useTracks,
  useLocalParticipant,
  useMediaDeviceSelect,
} from "@livekit/components-react";
import { Track } from "livekit-client";
import "@livekit/components-styles";


function KrillinVideoGrid() {
  const tracks = useTracks([
    { source: Track.Source.Camera, withPlaceholder: true },
    { source: Track.Source.ScreenShare, withPlaceholder: false },
  ], { onlySubscribed: false });

  const columns = Math.ceil(Math.sqrt(Math.max(tracks.length, 1)));
  const rows = Math.ceil(Math.max(tracks.length, 1) / columns);

  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      width: "100%",
      height: "min(75vh, 760px)",
      minHeight: "420px",
    }}>
      <div style={{
        flex: 1,
        minHeight: 0,
        display: "grid",
        gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${rows}, minmax(220px, 1fr))`,
        gap: "12px",
        overflowY: "auto",
      }}>
        {tracks.map((track) => (
          <ParticipantTile
            key={`${track.participant.identity}-${track.source}`}
            trackRef={track}
            style={{ width: "100%", height: "100%" }}
          />
        ))}
      </div>
      <ControlBar controls={{ chat: false, settings: false }} />
    </div>
  );
}

export default function MeetingPage({ params }: { params: Promise<{ room: string }> }) {
  const [room, setRoom] = useState("");
  const [title, setTitle] = useState("Krillin meeting");
  const [duration, setDuration] = useState(30);
  const [name, setName] = useState("");
  const [token, setToken] = useState("");
  const [serverUrl, setServerUrl] = useState("");
  const [error, setError] = useState("");
  const [remaining, setRemaining] = useState(0);
  const [meetingEndsAt, setMeetingEndsAt] = useState(0);
  const [joined, setJoined] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [summary, setSummary] = useState("");
  const [summarising, setSummarising] = useState(false);

  useEffect(() => {
    params.then(p => setRoom(p.room));
    const q = new URLSearchParams(window.location.search);
    setTitle(q.get("title") || "Krillin meeting");
    setDuration(Number(q.get("duration") || localStorage.getItem("krillin-duration-" + window.location.pathname.split("/").pop()) || 30));
    setRemaining(Number(q.get("duration") || 30) * 60);
  }, [params]);

  useEffect(() => {
    if (!joined || !meetingEndsAt) return;
    const update = () => setRemaining(
      Math.max(0, Math.ceil((meetingEndsAt - Date.now()) / 1000))
    );
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [joined, meetingEndsAt]);

  const time = useMemo(() => `${Math.floor(remaining / 60).toString().padStart(2,"0")}:${(remaining % 60).toString().padStart(2,"0")}`, [remaining]);

  async function joinMeeting(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      const res = await fetch("/api/token", { method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify({ room, name: name.trim() || "Guest", duration }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not connect to the meeting service.");
      setToken(data.token);
      setServerUrl(data.url);
      setMeetingEndsAt(data.startedAt + data.durationSeconds * 1000);
      setJoined(true);
    } catch (err) { setError(err instanceof Error ? err.message : "Something went wrong."); }
  }

  async function generateSummary() {
    if (!transcript.trim()) { setError("Paste or type meeting notes/transcript first."); return; }
    setSummarising(true); setError("");
    try {
      const res = await fetch("/api/summarize", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ transcript, title }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Summary could not be generated.");
      setSummary(data.summary);
    } catch (err) { setError(err instanceof Error ? err.message : "Summary failed."); }
    finally { setSummarising(false); }
  }

  if (!room) return <main className="meeting-shell"><p>Loading meeting…</p></main>;

  return <main className="meeting-shell">
    <header className="meeting-header"><a className="brand" href="/"><span className="brand-mark">K</span> krillin</a><div className="meeting-title">{title}</div><div className="timer-badge">◷ {time} left</div></header>
    {!joined ? <section className="join-card">
      <div className="eyebrow"><span/> YOU'RE INVITED</div><h1>Join your meeting</h1><p className="hero-text">Enter your name to join <b>{title}</b>.</p>
      <form onSubmit={joinMeeting}><label htmlFor="display-name">Your display name</label><input id="display-name" value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Gideon" required/><button className="primary-btn">Join meeting <span>→</span></button></form>
      <p className="secure-note">Video meetings require LiveKit credentials in the project environment.</p>
      {error && <p className="error">{error}</p>}
    </section> : <div className="meeting-layout">
      <section className="video-panel">
        <div className="video-top"><div><div className="card-kicker">LIVE MEETING</div><h2>{title}</h2></div><span className="live-pill"><i/> LIVE</span></div>
        <LiveKitRoom serverUrl={serverUrl} token={token} connect={true} video={true} audio={true} onDisconnected={()=>setJoined(false)}>
          <KrillinVideoGrid />
          <RoomAudioRenderer />
        </LiveKitRoom>
      </section>
      <aside className="notes-panel">
        <div className="card-kicker">AI MEETING SECRETARY</div><h2>Meeting notes</h2>
        <p className="muted">Add a transcript or discussion notes, then generate a structured summary.</p>
        <label htmlFor="transcript">Transcript / discussion notes</label><textarea id="transcript" value={transcript} onChange={e=>setTranscript(e.target.value)} placeholder="Paste the meeting transcript or type key discussion points here…" rows={9}/>
        <button className="primary-btn" onClick={generateSummary} disabled={summarising}>{summarising ? "Generating…" : "Generate AI minutes"} <span>✦</span></button>
        {summary && <div className="summary-box"><h3>Meeting summary</h3><pre>{summary}</pre><button className="secondary-btn" onClick={()=>navigator.clipboard.writeText(summary)}>Copy minutes</button></div>}
        <div className="time-warning">{remaining === 0 ? "Scheduled time is up. The meeting can continue, but your timer has ended." : remaining <= 300 ? "Your meeting is nearly over. Consider wrapping up." : "A reminder appears here during the final five minutes."}</div>
        {error && <p className="error">{error}</p>}
      </aside>
    </div>}
    <footer className="footer"><span>krillin by Krillin</span><a href="/">Back to dashboard</a><span>Prototype v0.1</span></footer>
  </main>;
}
