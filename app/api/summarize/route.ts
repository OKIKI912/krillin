import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req: NextRequest) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({ error: "AI is not configured yet. Add OPENAI_API_KEY to .env.local." }, { status: 503 });
    }
    const { transcript, title } = await req.json();
    if (!transcript?.trim()) return NextResponse.json({ error: "A transcript is required." }, { status: 400 });
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.2,
      messages: [
        { role: "system", content: "You are a precise meeting secretary. Create clear minutes using only information in the transcript. Never invent names, decisions, deadlines or facts. If something is not stated, write 'Not specified'. Format with headings: Overview, Key Discussion Points, Decisions Made, Action Items (owner and deadline if stated), Open Questions." },
        { role: "user", content: `Meeting: ${title || "Untitled meeting"}\n\nTranscript:\n${transcript}` }
      ]
    });
    return NextResponse.json({ summary: response.choices[0]?.message?.content || "No summary returned." });
  } catch (e) {
    const message = e instanceof Error ? e.message : "AI summary failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
