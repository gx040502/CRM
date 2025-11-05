import { getSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { OCRPrompt } from "@/lib/prompts/ocr";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const user = await getSession();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userRecord = await prisma.user.findUnique({
      where: { id: user.id },
      select: { geminiKey: true },
    });
    if (!userRecord?.geminiKey) {
      return NextResponse.json(
        {
          error: "Gemini API key not configured",
          message: "Add a Gemini API key in settings to use OCR.",
        },
        { status: 400 },
      );
    }

    const form = await req.formData();
    const file = form.get("image") as File | null;
    if (!file?.type?.startsWith("image/")) {
      return NextResponse.json({ error: "Valid image is required" }, { status: 400 });
    }

    const base64Image = Buffer.from(await file.arrayBuffer()).toString("base64");

    const genAI = new GoogleGenerativeAI(userRecord.geminiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });

    const result = await model.generateContent([
      OCRPrompt,
      { inlineData: { data: base64Image, mimeType: file.type } },
    ]);

    let text = result.response.text().trim();
    text = text.replaceAll(/```json|```/g, "").trim();

    const extracted = JSON.parse(text);

    const hasRegistrationNumber = Boolean(extracted.companyRegistrationNumber);
    const existingCompany = hasRegistrationNumber
      ? await prisma.company.findUnique({
          where: { registrationNumber: extracted.companyRegistrationNumber },
          select: { id: true, name: true },
        })
      : null;

    const companyId = existingCompany?.id ?? null;
    const companyDetails = {
      name: extracted.companyName ?? "",
      registrationNumber: extracted.companyRegistrationNumber ?? "",
      industry: extracted.industry ?? "",
      website: extracted.website ?? "",
      address: extracted.address ?? "",
    };

    return NextResponse.json({
      success: true,
      data: {
        name: extracted.name ?? "",
        email: extracted.email ?? "",
        phone: extracted.phone ?? "",
        jobTitle: extracted.jobTitle ?? "",
        linkedIn: extracted.linkedIn ?? "",
        companyId,
        companyDetails,
      },
    });
  } catch (error) {
    console.error("OCR processing error:", error);

    const message = error instanceof Error ? error.message : "";
    if (message.includes("API_KEY") || message.includes("API_KEY_INVALID")) {
      return NextResponse.json(
        {
          error: "Invalid API key",
          message: "Your Gemini API key is invalid. Update it in settings.",
        },
        { status: 400 },
      );
    }

    if (message.includes("quota") || message.includes("limit")) {
      return NextResponse.json(
        {
          error: "API quota exceeded",
          message: "Your Gemini quota has been exceeded. Try again later.",
        },
        { status: 429 },
      );
    }

    return NextResponse.json(
      {
        error: "OCR processing failed",
        message: "Could not process the business card. Try again or enter details manually.",
      },
      { status: 500 },
    );
  }
}
