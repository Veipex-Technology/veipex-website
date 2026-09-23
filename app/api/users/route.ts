import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json([
    { id: 1, name: "Alice" },
    { id: 2, name: "Bob" },
  ]);
}

export async function POST(request: Request) {
  const { name } = await request.json();
  return NextResponse.json({ id: Date.now(), name }, { status: 201 });
}
