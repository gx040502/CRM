import { CompanyDetails } from "@/types/ocr";

interface BusinessCardData {
  name: string;
  email: string;
  phone: string;
  jobTitle: string;
  company: string;
  linkedIn: string;
  companyId?: number | null;
  companyDetails?: CompanyDetails;
}

interface OCRResult {
  success: boolean;
  data?: Partial<BusinessCardData>;
  error?: string;
}

export async function ocrBusinessCard(file: File): Promise<OCRResult> {
  const formData = new FormData();
  formData.append("image", file);

  try {
    const response = await fetch("/api/ocr", { method: "POST", body: formData });
    const result = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error:
          (result as { message?: string; error?: string }).message ??
          (result as { message?: string; error?: string }).error ??
          "Failed to process business card. Please enter details manually.",
      };
    }

    if ("success" in result && result.success) {
      return { success: true, data: result.data ?? {} };
    }

    return {
      success: false,
      error: "Failed to process business card. Please enter details manually.",
    };
  } catch (err) {
    console.error("OCR processing error:", err);
    return {
      success: false,
      error: "Failed to process business card. Please enter details manually.",
    };
  }
}
