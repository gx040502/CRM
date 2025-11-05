export const OCRPrompt = `You are an OCR system specialized in extracting information from business cards.
Analyze this business card image and extract the following information in JSON format:

{
  "name": "Full name of the person",
  "email": "Email address",
  "phone": "Phone number",
  "jobTitle": "Job title or position",
  "company": "Company name",
  "linkedIn": "LinkedIn profile URL or username if visible"
}

Rules:
- Only extract information that is clearly visible in the image
- Return null for fields that are not found
- For phone numbers, include country code if visible
- For LinkedIn, extract the full URL if present, otherwise just the username
- Ensure the email is valid
- Return ONLY the JSON object, no additional text or explanation`;
