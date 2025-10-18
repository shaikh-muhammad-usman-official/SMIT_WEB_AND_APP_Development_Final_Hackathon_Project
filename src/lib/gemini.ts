import { GoogleGenerativeAI } from "@google/generative-ai"

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "")

async function downloadFileAsBase64(fileUrl: string): Promise<string> {
  try {
    console.log("[v0] Downloading file from:", fileUrl)
    const response = await fetch(fileUrl)
    if (!response.ok) {
      throw new Error(`Failed to download file: ${response.statusText}`)
    }
    const buffer = await response.arrayBuffer()
    // Convert ArrayBuffer to base64 string
    const bytes = new Uint8Array(buffer)
    let binary = ""
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i])
    }
    const base64 = Buffer.from(binary, "binary").toString("base64")
    console.log("[v0] Base64 conversion successful, length:", base64.length)
    return base64
  } catch (error) {
    console.error("[v0] Error downloading file:", error)
    throw error
  }
}

export async function analyzeHealthReport(fileUrl: string, fileType: string) {
  console.log("[v0] Starting analysis for:", fileUrl, "Type:", fileType)
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" })

  const prompt = `You are a medical report analyzer. Analyze this health report and provide:

1. A clear English summary of the findings
2. A Roman Urdu summary (using English characters for Urdu)
3. List of abnormal values found
4. 3-5 questions the patient should ask their doctor
5. Foods to avoid based on the findings
6. Recommended foods to eat
7. Home remedies that might help

Format your response as JSON with these exact keys:
{
  "englishSummary": "...",
  "urduSummary": "...",
  "abnormalValues": ["..."],
  "doctorQuestions": ["..."],
  "foodsToAvoid": ["..."],
  "recommendedFoods": ["..."],
  "homeRemedies": ["..."]
}

Important: Always include a disclaimer that this is for understanding only, not medical advice.`

  try {
    let response

    if (fileType === "pdf" || fileType === "image") {
      console.log("[v0] Downloading and converting file to base64...")
      const base64Data = await downloadFileAsBase64(fileUrl)
      const mimeType = fileType === "pdf" ? "application/pdf" : "image/jpeg"

      console.log("[v0] Sending to Gemini with MIME type:", mimeType)
      response = await model.generateContent([
        {
          text: prompt,
        },
        {
          inlineData: {
            mimeType,
            data: base64Data,
          },
        },
      ])
    } else {
      response = await model.generateContent(prompt)
    }

    const text = response.response.text()
    console.log("[v0] Gemini response received, length:", text.length)
    const jsonMatch = text.match(/\{[\s\S]*\}/)

    if (jsonMatch) {
      return JSON.parse(jsonMatch[0])
    }

    return {
      englishSummary: text,
      urduSummary: text,
      abnormalValues: [],
      doctorQuestions: [],
      foodsToAvoid: [],
      recommendedFoods: [],
      homeRemedies: [],
    }
  } catch (error) {
    console.error("[v0] Gemini API error:", error)
    throw error
  }
}
