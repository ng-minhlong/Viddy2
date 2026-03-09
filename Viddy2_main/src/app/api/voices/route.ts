import { NextRequest, NextResponse } from "next/server";

const getBackendUrl = () =>
  process.env.VIDDY_BACKEND_URL || "http://localhost:8000";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { limit = 20, page = 1, query = {} } = body;

    const formattedQuery: Record<string, unknown> = {};
    if (query.languages && Array.isArray(query.languages) && query.languages.length > 0) {
      formattedQuery.languages = query.languages;
    }
    if (query.genders && Array.isArray(query.genders) && query.genders.length > 0) {
      formattedQuery.genders = query.genders;
    }

    const base = getBackendUrl();
    const response = await fetch(`${base}/v1/voices/search`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        limit,
        page,
        query: formattedQuery,
      }),
    });

    if (!response.ok) {
      throw new Error(`Backend responded with status: ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error fetching voices:", error);
    return NextResponse.json(
      { error: "Failed to fetch voices" },
      { status: 500 }
    );
  }
}
