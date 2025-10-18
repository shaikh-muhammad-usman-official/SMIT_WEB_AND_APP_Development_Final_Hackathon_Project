import { type NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/db"
import Vitals from "@/models/Vitals"
import { verifyToken } from "@/lib/auth"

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

    const { date, bloodPressureSystolic, bloodPressureDiastolic, sugarLevel, weight, temperature, heartRate, notes } =
      await request.json()

    const vital = await Vitals.create({
      userId: decoded.userId,
      date: new Date(date),
      bloodPressureSystolic,
      bloodPressureDiastolic,
      sugarLevel,
      weight,
      temperature,
      heartRate,
      notes,
    })

    return NextResponse.json({ message: "Vital added successfully", vital }, { status: 201 })
  } catch (error) {
    console.error("Add vital error:", error)
    return NextResponse.json({ error: "Failed to add vital" }, { status: 500 })
  }
}
