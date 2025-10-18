import { type NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/db"
import MedicalFile from "@/models/MedicalFile"
import { verifyToken } from "@/lib/auth"

export async function GET(request: NextRequest) {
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

    const files = await MedicalFile.find({ userId: decoded.userId }).sort({
      uploadDate: -1,
    })

    return NextResponse.json({ files }, { status: 200 })
  } catch (error) {
    console.error("List files error:", error)
    return NextResponse.json({ error: "Failed to fetch files" }, { status: 500 })
  }
}
