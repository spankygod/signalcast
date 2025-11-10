import { NextRequest, NextResponse } from "next/server";
import { eq, and, gt } from "drizzle-orm";
import { db } from "@/lib/db";
import { walletSessions } from "@/db/schema";
import { 
  generateWebSocketToken,
  verifyWebSocketToken
} from "@/lib/auth";
import { refreshRequestSchema } from "@/lib/validations";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate request body
    const validation = refreshRequestSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid request", details: validation.error.issues },
        { status: 400 }
      );
    }

    const { sessionToken } = validation.data;

    // Verify the existing token
    const tokenVerification = verifyWebSocketToken(sessionToken);
    if (!tokenVerification.valid) {
      return NextResponse.json(
        { error: "Invalid or expired token" },
        { status: 401 }
      );
    }

    const { walletAddress } = tokenVerification;

    // Find valid session in database
    const session = await db.select()
      .from(walletSessions)
      .where(and(
        eq(walletSessions.walletAddress, walletAddress),
        eq(walletSessions.sessionToken, sessionToken),
        gt(walletSessions.nonceExpiresAt, new Date()) // Ensure session is still valid
      ))
      .limit(1);

    if (session.length === 0) {
      return NextResponse.json(
        { error: "Session not found or expired" },
        { status: 401 }
      );
    }

    // Generate new WebSocket token
    const { token: newWebSocketToken, expiresAt } = generateWebSocketToken(walletAddress);

    // Update session with new token
    await db.update(walletSessions)
      .set({ 
        sessionToken: newWebSocketToken,
        nonceExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // Extend session for 24 hours
      })
      .where(eq(walletSessions.sessionToken, sessionToken));

    // Set new HTTP-only cookie
    const response = NextResponse.json({
      websocketToken: newWebSocketToken,
      expiresAt: expiresAt.toISOString(),
    });

    response.cookies.set('session-token', newWebSocketToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60, // 1 hour
      path: '/',
    });

    return response;
  } catch (error) {
    console.error("Error in /api/auth/refresh:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
