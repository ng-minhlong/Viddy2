import { NextResponse } from "next/server";

const getBackendUrl = () =>
  process.env.VIDDY_BACKEND_URL || "http://localhost:8000";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const base = getBackendUrl();

    const projectResponse = await fetch(`${base}/v1/projects`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!projectResponse.ok) {
      const projectError = await projectResponse.json();
      return NextResponse.json(
        { message: projectError?.message || "Failed to create project" },
        { status: projectResponse.status }
      );
    }

    const projectData = await projectResponse.json();
    const projectId = projectData.project.id;

    const exportResponse = await fetch(
      `${base}/v1/projects/${projectId}/export`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      }
    );

    if (!exportResponse.ok) {
      const exportError = await exportResponse.json();
      return NextResponse.json(
        { message: exportError?.message || "Failed to initialize export" },
        { status: exportResponse.status }
      );
    }

    const exportData = await exportResponse.json();
    return NextResponse.json(exportData, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type");
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { message: "id parameter is required" },
        { status: 400 }
      );
    }
    if (!type) {
      return NextResponse.json(
        { message: "type parameter is required" },
        { status: 400 }
      );
    }

    const base = getBackendUrl();
    const response = await fetch(
      `${base}/v1/projects/render/${id}/status`,
      { headers: { "Content-Type": "application/json" }, cache: "no-store" }
    );

    if (!response.ok) {
      return NextResponse.json(
        { message: "Failed to fetch export status" },
        { status: response.status }
      );
    }

    const statusData = await response.json();
    return NextResponse.json(statusData, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
