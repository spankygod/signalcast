import { NextRequest, NextResponse } from "next/server";
import { eq, desc } from "drizzle-orm";
import { db } from "@/lib/db";
import { savedViews } from "@/db/schema";
import { savedViewCreateSchema } from "@/lib/validations";
import { verifyWebSocketToken } from "@/lib/auth";

// GET /api/saved-views - List user's saved views
export async function GET(request: NextRequest) {
  try {
    // Get session token from cookie or Authorization header
    const sessionToken = request.cookies.get('session-token')?.value || 
                      request.headers.get('authorization')?.replace('Bearer ', '');

    if (!sessionToken) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    // Verify token
    const tokenVerification = verifyWebSocketToken(sessionToken);
    if (!tokenVerification.valid) {
      return NextResponse.json(
        { error: "Invalid or expired session" },
        { status: 401 }
      );
    }

    const { walletAddress } = tokenVerification;

    // Get user's saved views
    const userSavedViews = await db.select()
      .from(savedViews)
      .where(eq(savedViews.walletAddress, walletAddress))
      .orderBy(desc(savedViews.updatedAt));

    return NextResponse.json({
      data: userSavedViews,
    });
  } catch (error) {
    console.error("Error in GET /api/saved-views:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/saved-views - Create new saved view
export async function POST(request: NextRequest) {
  try {
    // Get session token from cookie or Authorization header
    const sessionToken = request.cookies.get('session-token')?.value || 
                      request.headers.get('authorization')?.replace('Bearer ', '');

    if (!sessionToken) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    // Verify token
    const tokenVerification = verifyWebSocketToken(sessionToken);
    if (!tokenVerification.valid) {
      return NextResponse.json(
        { error: "Invalid or expired session" },
        { status: 401 }
      );
    }

    const { walletAddress } = tokenVerification;

    const body = await request.json();
    const validation = savedViewCreateSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid request", details: validation.error.issues },
        { status: 400 }
      );
    }

    const { title, filters } = validation.data;

    // Create new saved view
    const [newSavedView] = await db.insert(savedViews)
      .values({
        walletAddress,
        title,
        filters,
      })
      .returning();

    return NextResponse.json({
      data: newSavedView,
    }, { status: 201 });
  } catch (error) {
    console.error("Error in POST /api/saved-views:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
