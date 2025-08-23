// app/api/search-members/route.ts
import { NextRequest, NextResponse } from "next/server";

const GAS_URL = process.env.GAS_URL!;

export async function POST(req: NextRequest) {
  try {
    const { searchTerm } = await req.json();

    if (!searchTerm || searchTerm.length < 2) {
      return NextResponse.json(
        {
          ok: false,
          error: "Search term must be at least 2 characters",
        },
        { status: 400 }
      );
    }

    const response = await fetch(GAS_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "search_members",
        searchTerm: searchTerm,
      }),
    });

    const text = await response.text();
    let gasResponse;

    try {
      gasResponse = JSON.parse(text);
    } catch (parseError) {
      console.error("Failed to parse GAS response:", parseError);
      return NextResponse.json(
        {
          ok: false,
          error: "Invalid response from server",
        },
        { status: 500 }
      );
    }

    if (!gasResponse.ok) {
      return NextResponse.json(
        {
          ok: false,
          error: gasResponse.message || "Search failed",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      data: gasResponse.data,
    });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    console.error("Search API error:", error);
    return NextResponse.json(
      {
        ok: false,
        error: error.message || "Server error",
      },
      { status: 500 }
    );
  }
}
