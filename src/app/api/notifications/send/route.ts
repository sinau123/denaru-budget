import { NextRequest, NextResponse } from "next/server";
import { firebaseMessaging } from "@/lib/firebase-messaging/firebase-messaging-server";

export interface CreateRequest {
  fids: string;
  title: string;
  body: string;
}

export async function POST(request: NextRequest) {
  try {
    const { fids, title, body }: CreateRequest = await request.json();

    if (!fids || !title || !body) {
      return NextResponse.json(
        { error: "fids, title and body are required" },
        { status: 400 },
      );
    }

    // Send notification to all registered devices
    const response = await firebaseMessaging.sendEachForMulticast({
      fids: fids.split(","),
      data: {
        type: "general",
        title,
        body,
      },
    });

    return NextResponse.json({
      success: true,
      successCount: response.successCount,
      failureCount: response.failureCount,
    });
  } catch (error) {
    console.error("FCM notification error:", error);

    return NextResponse.json(
      { error: "Failed to send notification" },
      { status: 500 },
    );
  }
}
