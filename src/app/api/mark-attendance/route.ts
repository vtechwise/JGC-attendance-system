// app/api/mark-attendance/route.ts
import { NextRequest, NextResponse } from "next/server";

const GAS_URL = process.env.GAS_URL!;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { memberId, name, email, phone } = body;

    if (!name || !email || !phone) {
      return NextResponse.json(
        {
          ok: false,
          error: "Missing required member information",
        },
        { status: 400 }
      );
    }

    const response = await fetch(GAS_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "mark_attendance",
        memberId,
        name,
        email,
        phone,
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
          error: gasResponse.message || "Failed to mark attendance",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      message: gasResponse.message,
      data: gasResponse.data,
    });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    console.error("Mark attendance API error:", error);
    return NextResponse.json(
      {
        ok: false,
        error: error.message || "Server error",
      },
      { status: 500 }
    );
  }
}
