import { NextRequest, NextResponse } from "next/server";

const GAS_URL = process.env.GAS_URL!;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    console.log("Frontend received:", body);

    // Validate data before sending
    if (!body.name || !body.email || !body.phone) {
      return NextResponse.json(
        {
          ok: false,
          error: "Missing required fields: name, email, or phone",
        },
        { status: 400 }
      );
    }

    console.log("Sending to GAS:", JSON.stringify(body));

    const res = await fetch(GAS_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    console.log("GAS response status:", res.status);
    const text = await res.text();
    console.log("GAS response text:", text);

    let gasResponse;
    try {
      gasResponse = JSON.parse(text);
    } catch (parseError) {
      console.error("Failed to parse GAS response:", parseError);
      return NextResponse.json(
        {
          ok: false,
          error: "Invalid response from Google Apps Script",
          rawResponse: text,
        },
        { status: 500 }
      );
    }

    if (!gasResponse.ok) {
      return NextResponse.json(
        {
          ok: false,
          error: gasResponse.error || "Unknown error from Google Apps Script",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      result: gasResponse,
    });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (err: any) {
    console.error("API route error:", err);
    return NextResponse.json(
      {
        ok: false,
        error: err.message || "Server error",
      },
      { status: 500 }
    );
  }
}
