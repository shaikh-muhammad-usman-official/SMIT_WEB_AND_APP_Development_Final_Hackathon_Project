import { type NextRequest, NextResponse } from "next/server"
import { v2 as cloudinary } from "cloudinary"
import dbConnect from "@/lib/db"
import MedicalFile from "@/models/MedicalFile"
import { verifyToken } from "@/lib/auth"

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization")
    console.log("[v0] Auth header present:", !!authHeader)

    const token = authHeader?.split(" ")[1]
    if (!token) {
      console.log("[v0] No token found in authorization header")
      return NextResponse.json({ error: "Unauthorized - No token provided" }, { status: 401 })
    }

    console.log("[v0] Token extracted, length:", token.length)
    const decoded = verifyToken(token)
    if (!decoded) {
      console.log("[v0] Token verification failed")
      return NextResponse.json({ error: "Invalid token - Token verification failed" }, { status: 401 })
    }

    await dbConnect()

    const formData = await request.formData()
    const file = formData.get("file") as File
    const reportType = formData.get("reportType") as string
    const uploadDate = formData.get("uploadDate") as string
    const description = formData.get("description") as string

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const result = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          resource_type: "auto",
          folder: "healthmate",
        },
        (error, result) => {
          if (error) reject(error)
          else resolve(result)
        },
      )

      uploadStream.end(buffer)
    })

    const uploadResult = result as any

    const medicalFile = await MedicalFile.create({
      userId: decoded.userId,
      fileName: file.name,
      fileUrl: uploadResult.secure_url,
      fileType: file.type.includes("pdf") ? "pdf" : "image",
      uploadDate: new Date(uploadDate),
      reportType,
      description,
    })

    return NextResponse.json(
      {
        message: "File uploaded successfully",
        file: medicalFile,
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Upload error:", error)
    return NextResponse.json({ error: "Upload failed" }, { status: 500 })
  }
}
