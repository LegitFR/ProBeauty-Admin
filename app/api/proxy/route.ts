import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://vps-9ebf5d76.vps.ovh.net:5000/api/v1";

function joinBackendUrl(baseUrl: string, path: string): string {
  const trimmedBase = baseUrl.replace(/\/+$/, "");
  const normalizedPath = path ? (path.startsWith("/") ? path : `/${path}`) : "";

  // Avoid duplicating /api/v1 when base already includes it.
  if (
    trimmedBase.endsWith("/api/v1") &&
    normalizedPath.startsWith("/api/v1/")
  ) {
    return `${trimmedBase}${normalizedPath.replace(/^\/api\/v1/, "")}`;
  }

  return `${trimmedBase}${normalizedPath}`;
}

export async function POST(request: NextRequest) {
  try {
    // Try to parse JSON body, but handle empty body gracefully
    let body = {};
    try {
      const text = await request.text();
      if (text && text.trim()) {
        body = JSON.parse(text);
      }
    } catch (parseError) {
    }

    const path = request.nextUrl.searchParams.get("path") || "";


    // Forward all relevant headers from the original request
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    // Forward Authorization header if present
    const authHeader = request.headers.get("authorization");
    if (authHeader) {
      headers["Authorization"] = authHeader;
    }

    const response = await fetch(joinBackendUrl(BACKEND_URL, path), {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });


    // Check if response is JSON
    const contentType = response.headers.get("content-type");
    if (!contentType || !contentType.includes("application/json")) {
      const text = await response.text();
      return NextResponse.json(
        { message: "Backend returned non-JSON response", details: text },
        { status: 502 },
      );
    }

    const data = await response.json();

    return NextResponse.json(data, { status: response.status });
  } catch (error: any) {
    return NextResponse.json(
      {
        message: error.message || "Proxy request failed",
        error: String(error),
      },
      { status: 500 },
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const path = request.nextUrl.searchParams.get("path") || "";


    // Forward all relevant headers from the original request
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    // Forward Authorization header if present
    const authHeader = request.headers.get("authorization");
    if (authHeader) {
      headers["Authorization"] = authHeader;
    }

    const response = await fetch(joinBackendUrl(BACKEND_URL, path), {
      method: "GET",
      headers,
    });


    // Check if response is JSON
    const contentType = response.headers.get("content-type");
    if (!contentType || !contentType.includes("application/json")) {
      const text = await response.text();
      return NextResponse.json(
        { message: "Backend returned non-JSON response", details: text },
        { status: 502 },
      );
    }

    const data = await response.json();

    return NextResponse.json(data, { status: response.status });
  } catch (error: any) {
    return NextResponse.json(
      {
        message: error.message || "Proxy request failed",
        error: String(error),
      },
      { status: 500 },
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const path = request.nextUrl.searchParams.get("path") || "";


    // Forward all relevant headers from the original request
    const headers: Record<string, string> = {};

    // Forward Authorization header if present
    const authHeader = request.headers.get("authorization");
    if (authHeader) {
      headers["Authorization"] = authHeader;
    }

    // Check if it's a multipart/form-data request
    const contentType = request.headers.get("content-type");
    let body;

    if (contentType?.includes("multipart/form-data")) {
      // For multipart, pass the formData directly
      body = await request.formData();
    } else {
      // For JSON, parse and stringify
      headers["Content-Type"] = "application/json";
      const jsonBody = await request.json();
      body = JSON.stringify(jsonBody);
    }

    const response = await fetch(`${BACKEND_URL}${path}`, {
      method: "PATCH",
      headers,
      body,
    });


    // Check if response is JSON
    const responseContentType = response.headers.get("content-type");
    if (
      !responseContentType ||
      !responseContentType.includes("application/json")
    ) {
      const text = await response.text();
      return NextResponse.json(
        { message: "Backend returned non-JSON response", details: text },
        { status: 502 },
      );
    }

    const data = await response.json();

    return NextResponse.json(data, { status: response.status });
  } catch (error: any) {
    return NextResponse.json(
      {
        message: error.message || "Proxy request failed",
        error: String(error),
      },
      { status: 500 },
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const path = request.nextUrl.searchParams.get("path") || "";


    // Forward all relevant headers from the original request
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    // Forward Authorization header if present
    const authHeader = request.headers.get("authorization");
    if (authHeader) {
      headers["Authorization"] = authHeader;
    }

    const response = await fetch(`${BACKEND_URL}${path}`, {
      method: "DELETE",
      headers,
    });


    // Check if response is JSON
    const contentType = response.headers.get("content-type");
    if (!contentType || !contentType.includes("application/json")) {
      const text = await response.text();
      return NextResponse.json(
        { message: "Backend returned non-JSON response", details: text },
        { status: 502 },
      );
    }

    const data = await response.json();

    return NextResponse.json(data, { status: response.status });
  } catch (error: any) {
    return NextResponse.json(
      {
        message: error.message || "Proxy request failed",
        error: String(error),
      },
      { status: 500 },
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const path = request.nextUrl.searchParams.get("path") || "";


    // Forward all relevant headers from the original request
    const headers: Record<string, string> = {};

    // Forward Authorization header if present
    const authHeader = request.headers.get("authorization");
    if (authHeader) {
      headers["Authorization"] = authHeader;
    }

    // Check if it's a multipart/form-data request
    const contentType = request.headers.get("content-type");
    let body;

    if (contentType?.includes("multipart/form-data")) {
      // For multipart, pass the formData directly
      body = await request.formData();
    } else {
      // For JSON, parse and stringify
      headers["Content-Type"] = "application/json";
      const jsonBody = await request.json();
      body = JSON.stringify(jsonBody);
    }

    const response = await fetch(`${BACKEND_URL}${path}`, {
      method: "PUT",
      headers,
      body,
    });


    // Check if response is JSON
    const responseContentType = response.headers.get("content-type");
    if (
      !responseContentType ||
      !responseContentType.includes("application/json")
    ) {
      const text = await response.text();
      return NextResponse.json(
        { message: "Backend returned non-JSON response", details: text },
        { status: 502 },
      );
    }

    const data = await response.json();

    return NextResponse.json(data, { status: response.status });
  } catch (error: any) {
    return NextResponse.json(
      {
        message: error.message || "Proxy request failed",
        error: String(error),
      },
      { status: 500 },
    );
  }
}
