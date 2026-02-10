import { NextRequest, NextResponse } from "next/server";
import { generateAllIcons, validateInput } from "@/lib/generate-icons";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("icon") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "No file provided." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Validate first to give a clear error
    try {
      await validateInput(buffer);
    } catch (err) {
      return NextResponse.json(
        { error: (err as Error).message },
        { status: 400 }
      );
    }

    const zipBuffer = await generateAllIcons(buffer);

    return new NextResponse(new Uint8Array(zipBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": 'attachment; filename="icons.zip"',
        "Content-Length": zipBuffer.length.toString(),
      },
    });
  } catch (err) {
    console.error("Icon generation failed:", err);
    return NextResponse.json(
      { error: "Icon generation failed. Please try again." },
      { status: 500 }
    );
  }
}
