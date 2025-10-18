import mongoose, { Schema, type Document } from "mongoose"

export interface IVitals extends Document {
  userId: mongoose.Types.ObjectId
  date: Date
  bloodPressureSystolic?: number
  bloodPressureDiastolic?: number
  sugarLevel?: number
  weight?: number
  temperature?: number
  heartRate?: number
  notes?: string
  createdAt: Date
  updatedAt: Date
}

const VitalsSchema = new Schema<IVitals>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    bloodPressureSystolic: Number,
    bloodPressureDiastolic: Number,
    sugarLevel: Number,
    weight: Number,
    temperature: Number,
    heartRate: Number,
    notes: String,
  },
  { timestamps: true },
)

const Vitals = mongoose.models.Vitals || mongoose.model<IVitals>("Vitals", VitalsSchema)

export default Vitals
export type { IVitals }
