// app/api/transcribe/route.ts
import { NextResponse } from "next/server";

const getBackendUrl = () =>
  process.env.VIDDY_BACKEND_URL || "http://localhost:8000";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const base = getBackendUrl();
    const response = await fetch(`${base}/v1/audios/speech-to-text`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const responseData = await response.json();
    if (!response.ok) {
      return NextResponse.json(
        { message: responseData?.message || "Failed to convert audio to text" },
        { status: response.status }
      );
    }

    return NextResponse.json(responseData, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
