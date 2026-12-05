import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(
    {
      status: "disabled",
      message: "SMS gateway is temporarily disabled. Please use Email/Password or Google OAuth.",
    },
    { status: 503 }
  );
}

export async function POST(_request: NextRequest) {
  // SECURITY: Disabled to prevent credit exhaustion / SMS bombing until Supabase native phone auth is wired
  return NextResponse.json(
    {
      error: "SMS OTP authentication is temporarily disabled pending provider session integration. Please sign in with Email or Google OAuth.",
      disabled: true,
    },
    { status: 503 }
  );
}
