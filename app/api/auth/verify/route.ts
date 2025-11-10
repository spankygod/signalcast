import { NextRequest, NextResponse } from "next/server";
import { eq, and } from "drizzle-orm";
import { db } from "@/lib/db";
import { walletSessions } from "@/db/schema";
import { 
  generateWebSocketToken,
  verifySignature,
  isValidAddress,
  isNonceExpired
} from "@/lib/auth";
import { verifyRequestSchema } from "@/lib/validations";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate request body
    const validation = verifyRequestSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid request", details: validation.error.issues },
        { status: 400 }
      );
    }

    const { walletAddress, nonce, signature, nonceId } = validation.data;

    // Validate wallet address format
    if (!isValidAddress(walletAddress)) {
      return NextResponse.json(
        { error: "Invalid wallet address format" },
        { status: 400 }
      );
    }

    const normalizedAddress = walletAddress.toLowerCase();

    // Find the nonce session
    const session = await db.select()
      .from(walletSessions)
      .where(and(
        eq(walletSessions.id, nonceId),
        eq(walletSessions.walletAddress, normalizedAddress),
        eq(walletSessions.nonce, nonce)
      ))
      .limit(1);

    if (session.length === 0) {
      return NextResponse.json(
        { error: "Invalid nonce or session not found" },
        { status: 404 }
      );
    }

    const sessionData = session[0];

    // Check if nonce has expired
    if (isNonceExpired(sessionData.nonceExpiresAt)) {
      return NextResponse.json(
        { error: "Nonce has expired" },
        { status: 410 }
      );
    }

    // Verify the signature
    const message = nonce;
    const isValidSig = verifySignature(message, signature, normalizedAddress);
    
    if (!isValidSig) {
      return NextResponse.json(
        { error: "Invalid signature" },
        { status: 401 }
      );
    }

    // Generate WebSocket token
    const { token: websocketToken, expiresAt } = generateWebSocketToken(normalizedAddress);

    // Update session with the token
    await db.update(walletSessions)
      .set({ 
        sessionToken: websocketToken,
        nonceExpiresAt: new Date() // Invalidate nonce after successful verification
      })
      .where(eq(walletSessions.id, nonceId));

    // Set HTTP-only cookie for the session
    const response = NextResponse.json({
      websocketToken,
      expiresAt: expiresAt.toISOString(),
    });

    response.cookies.set('session-token', websocketToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60, // 1 hour
      path: '/',
    });

    return response;
  } catch (error) {
    console.error("Error in /api/auth/verify:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
