import { requireAuth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { OCRPrompt } from "@/lib/prompts/ocr";
import { formatPhoneNumber } from "@/lib/utils";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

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

    const gemini = new GoogleGenerativeAI(userRecord.geminiKey);
    const model = gemini.getGenerativeModel({ model: "gemini-2.5-flash-lite" });

    const response = await model.generateContent([
      OCRPrompt,
      { inlineData: { data: base64Image, mimeType: file.type } },
    ]);

    let text = response.response.text().trim();
    text = text.replaceAll(/```json|```/g, "").trim();
    const data = JSON.parse(text);

    const existingCompany = data.companyRegistrationNumber
      ? await prisma.company.findUnique({
          where: { registrationNumber: data.companyRegistrationNumber },
          select: { id: true, name: true },
        })
      : null;

    const result = {
      success: true,
      data: {
        name: data.name ?? "",
        email: data.email ?? "",
        phone: formatPhoneNumber(data.phone) ?? "",
        jobTitle: data.jobTitle ?? "",
        linkedIn: data.linkedIn ?? "",
        companyId: existingCompany?.id ?? null,
        companyDetails: {
          name: data.companyName ?? "",
          registrationNumber: data.companyRegistrationNumber ?? "",
          industry: data.industry ?? "",
          website: data.website ?? "",
          address: data.address ?? "",
        },
      },
    };

    return NextResponse.json(result);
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
