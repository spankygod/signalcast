import { NextRequest, NextResponse } from "next/server";
import { eq, and } from "drizzle-orm";
import { db } from "@/lib/db";
import { savedViews } from "@/db/schema";
import { savedViewUpdateSchema } from "@/lib/validations";
import { verifyWebSocketToken } from "@/lib/auth";

// PUT /api/saved-views/[id] - Update saved view
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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
    const { id: viewId } = await params;

    // Check if saved view exists and belongs to user
    const [existingView] = await db.select()
      .from(savedViews)
      .where(and(
        eq(savedViews.id, viewId),
        eq(savedViews.walletAddress, walletAddress)
      ))
      .limit(1);

    if (!existingView) {
      return NextResponse.json(
        { error: "Saved view not found or access denied" },
        { status: 404 }
      );
    }

    const body = await request.json();
    const validation = savedViewUpdateSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid request", details: validation.error.issues },
        { status: 400 }
      );
    }

    const updates = validation.data;

    // Don't allow empty updates
    if (!updates.title && !updates.filters) {
      return NextResponse.json(
        { error: "At least one field (title or filters) must be provided" },
        { status: 400 }
      );
    }

    // Update saved view
    const [updatedView] = await db.update(savedViews)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(and(
        eq(savedViews.id, viewId),
        eq(savedViews.walletAddress, walletAddress)
      ))
      .returning();

    return NextResponse.json({
      data: updatedView,
    });
  } catch (error) {
    console.error("Error in PUT /api/saved-views/[id]:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// DELETE /api/saved-views/[id] - Delete saved view
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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
    const { id: viewId } = await params;

    // Check if saved view exists and belongs to user
    const [existingView] = await db.select()
      .from(savedViews)
      .where(and(
        eq(savedViews.id, viewId),
        eq(savedViews.walletAddress, walletAddress)
      ))
      .limit(1);

    if (!existingView) {
      return NextResponse.json(
        { error: "Saved view not found or access denied" },
        { status: 404 }
      );
    }

    // Delete saved view
    await db.delete(savedViews)
      .where(and(
        eq(savedViews.id, viewId),
        eq(savedViews.walletAddress, walletAddress)
      ));

    return NextResponse.json({
      message: "Saved view deleted successfully",
      data: { id: viewId },
    });
  } catch (error) {
    console.error("Error in DELETE /api/saved-views/[id]:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
