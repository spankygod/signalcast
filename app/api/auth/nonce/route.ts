import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { userProfiles, walletSessions } from "@/db/schema";
import { 
  generateNonce, 
  generateNonceId, 
  getNonceExpiry,
  isValidAddress 
} from "@/lib/auth";
import { nonceRequestSchema } from "@/lib/validations";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate request body
    const validation = nonceRequestSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid request", details: validation.error.issues },
        { status: 400 }
      );
    }

    const { walletAddress } = validation.data;

    // Validate wallet address format
    if (!isValidAddress(walletAddress)) {
      return NextResponse.json(
        { error: "Invalid wallet address format" },
        { status: 400 }
      );
    }

    const normalizedAddress = walletAddress.toLowerCase();

    // Ensure user profile exists
    await db.insert(userProfiles)
      .values({
        walletAddress: normalizedAddress,
      })
      .onConflictDoNothing();

    // Generate and store nonce
    const nonce = generateNonce();
    const nonceId = generateNonceId();
    const nonceExpiresAt = getNonceExpiry();

    await db.insert(walletSessions).values({
      id: nonceId,
      walletAddress: normalizedAddress,
      nonce,
      nonceExpiresAt,
    });

    return NextResponse.json({
      nonce,
      nonceId,
    });
  } catch (error) {
    console.error("Error in /api/auth/nonce:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
