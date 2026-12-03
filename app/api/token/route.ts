import { NextRequest, NextResponse } from "next/server";
import { AccessToken } from "livekit-server-sdk";

export async function POST(req: NextRequest) {
  try {
    const { room, name } = await req.json();
    const url = process.env.LIVEKIT_URL;
    const apiKey = process.env.LIVEKIT_API_KEY;
    const apiSecret = process.env.LIVEKIT_API_SECRET;
    if (!url || !apiKey || !apiSecret) {
      return NextResponse.json({ error: "Video is not configured yet. Add LIVEKIT_URL, LIVEKIT_API_KEY and LIVEKIT_API_SECRET to .env.local." }, { status: 503 });
    }
    if (!room || !name) return NextResponse.json({ error: "Room and display name are required." }, { status: 400 });
    const at = new AccessToken(apiKey, apiSecret, { identity: `${name}-${Math.random().toString(36).slice(2,7)}`, name });
    at.addGrant({ roomJoin: true, room, canPublish: true, canSubscribe: true });
    return NextResponse.json({ token: await at.toJwt(), url });
  } catch {
    return NextResponse.json({ error: "Unable to create meeting access token." }, { status: 500 });
  }
}
