import { NextResponse } from "next/server";

const getBackendUrl = () =>
  process.env.VIDDY_BACKEND_URL || "http://localhost:8000";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json(
        { message: "id parameter is required" },
        { status: 400 }
      );
    }

    const base = getBackendUrl();
    const response = await fetch(
      `${base}/v1/projects/render/${id}/status`,
      {
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
      }
    );

    const statusData = await response.json();

    if (!response.ok) {
      const error = new Error(
        statusData?.message || "Failed to get export status"
      );
      (error as Error & { status?: number }).status = response.status;
      throw error;
    }

    return NextResponse.json(statusData, { status: 200 });
  } catch (error: unknown) {
    console.error(error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
