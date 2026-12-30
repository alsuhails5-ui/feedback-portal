import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { getFeedback, saveFeedback, validateInput, type Feedback } from "@/lib/feedback";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function dbError() {
  return NextResponse.json(
    { error: "Cloud database is not configured. Add UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN in Vercel Environment Variables." },
    { status: 503 }
  );
}

export async function GET() {
  try {
    const entries = await getFeedback();
    return NextResponse.json(entries.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
  } catch (error) {
    if (error instanceof Error && error.message === "DATABASE_NOT_CONFIGURED") return dbError();
    return NextResponse.json({ error: "Could not load feedback." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const input = validateInput(await request.json());
    if (!input) return NextResponse.json({ error: "Please enter a valid name, message and rating." }, { status: 400 });
    const entries = await getFeedback();
    const item: Feedback = { id: randomUUID(), ...input, createdAt: new Date().toISOString() };
    await saveFeedback([item, ...entries]);
    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "DATABASE_NOT_CONFIGURED") return dbError();
    return NextResponse.json({ error: "Unable to submit feedback. Please try again." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const input = validateInput(body);
    if (!input || typeof body.id !== "string") return NextResponse.json({ error: "Invalid feedback details." }, { status: 400 });
    const entries = await getFeedback();
    const index = entries.findIndex((entry) => entry.id === body.id);
    if (index < 0) return NextResponse.json({ error: "Feedback not found." }, { status: 404 });
    const updated = { ...entries[index], ...input, updatedAt: new Date().toISOString() };
    entries[index] = updated;
    await saveFeedback(entries);
    return NextResponse.json(updated);
  } catch (error) {
    if (error instanceof Error && error.message === "DATABASE_NOT_CONFIGURED") return dbError();
    return NextResponse.json({ error: "Unable to update feedback." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { id } = await request.json();
    if (typeof id !== "string" || !id) return NextResponse.json({ error: "A valid feedback ID is required." }, { status: 400 });
    const entries = await getFeedback();
    if (!entries.some((entry) => entry.id === id)) return NextResponse.json({ error: "Feedback not found." }, { status: 404 });
    await saveFeedback(entries.filter((entry) => entry.id !== id));
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error && error.message === "DATABASE_NOT_CONFIGURED") return dbError();
    return NextResponse.json({ error: "Unable to delete feedback." }, { status: 500 });
  }
}