import { NextRequest, NextResponse } from "next/server";
import { AccessToken, RoomServiceClient } from "livekit-server-sdk";

export async function POST(req: NextRequest) {
  try {
    const { room, name, duration } = await req.json();

    const url = process.env.LIVEKIT_URL;
    const apiKey = process.env.LIVEKIT_API_KEY;
    const apiSecret = process.env.LIVEKIT_API_SECRET;

    if (!url || !apiKey || !apiSecret) {
      return NextResponse.json(
        { error: "Video service is not configured." },
        { status: 503 }
      );
    }

    if (!room || !name) {
      return NextResponse.json(
        { error: "Room and display name are required." },
        { status: 400 }
      );
    }

    const requestedDuration = Math.min(
      1440,
      Math.max(1, Number(duration) || 30)
    );

    const service = new RoomServiceClient(url, apiKey, apiSecret);

    let roomInfo = (await service.listRooms([room]))[0];

    if (!roomInfo) {
      try {
        roomInfo = await service.createRoom({
          name: room,
          metadata: JSON.stringify({
            startedAt: Date.now(),
            durationSeconds: requestedDuration * 60,
          }),
        });
      } catch {
        roomInfo = (await service.listRooms([room]))[0];
        if (!roomInfo) throw new Error("Could not initialize meeting.");
      }
    }

    let meeting;

    try {
      meeting = JSON.parse(roomInfo.metadata || "{}");
    } catch {
      meeting = {};
    }

    if (!meeting.startedAt || !meeting.durationSeconds) {
      meeting = {
        startedAt: Date.now(),
        durationSeconds: requestedDuration * 60,
      };

      await service.updateRoomMetadata(room, JSON.stringify(meeting));
    }

    const at = new AccessToken(apiKey, apiSecret, {
      identity: `${name}-${Math.random().toString(36).slice(2, 7)}`,
      name,
    });

    at.addGrant({
      roomJoin: true,
      room,
      canPublish: true,
      canSubscribe: true,
    });

    return NextResponse.json({
      token: await at.toJwt(),
      url,
      startedAt: meeting.startedAt,
      durationSeconds: meeting.durationSeconds,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to create meeting access token." },
      { status: 500 }
    );
  }
}
