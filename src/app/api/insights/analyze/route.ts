import { type NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/db"
import MedicalFile from "@/models/MedicalFile"
import AiInsight from "@/models/AiInsight"
import { verifyToken } from "@/lib/auth"
import { analyzeHealthReport } from "@/lib/gemini"

export async function POST(request: NextRequest) {
  try {
    const token = request.headers.get("authorization")?.split(" ")[1]
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    await dbConnect()

    const { fileId } = await request.json()

    const medicalFile = await MedicalFile.findById(fileId)
    if (!medicalFile || medicalFile.userId.toString() !== decoded.userId) {
      return NextResponse.json({ error: "File not found" }, { status: 404 })
    }

    // Check if insight already exists
    let insight = await AiInsight.findOne({ fileId })
    if (insight) {
      return NextResponse.json({ insight }, { status: 200 })
    }

    // Analyze with Gemini
    const analysis = await analyzeHealthReport(medicalFile.fileUrl, medicalFile.fileType)

    insight = await AiInsight.create({
      fileId,
      userId: decoded.userId,
      ...analysis,
    })

    return NextResponse.json({ insight }, { status: 201 })
  } catch (error) {
    console.error("Analysis error:", error)
    return NextResponse.json({ error: "Analysis failed" }, { status: 500 })
  }
}
