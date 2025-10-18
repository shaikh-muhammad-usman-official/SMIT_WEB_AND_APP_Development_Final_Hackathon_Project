import mongoose, { Schema, type Document } from "mongoose"

export interface IAiInsight extends Document {
  fileId: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  englishSummary: string
  urduSummary: string
  abnormalValues: string[]
  doctorQuestions: string[]
  foodsToAvoid: string[]
  recommendedFoods: string[]
  homeRemedies: string[]
  disclaimer: string
  createdAt: Date
  updatedAt: Date
}

const AiInsightSchema = new Schema<IAiInsight>(
  {
    fileId: {
      type: Schema.Types.ObjectId,
      ref: "MedicalFile",
      required: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    englishSummary: {
      type: String,
      required: true,
    },
    urduSummary: {
      type: String,
      required: true,
    },
    abnormalValues: [String],
    doctorQuestions: [String],
    foodsToAvoid: [String],
    recommendedFoods: [String],
    homeRemedies: [String],
    disclaimer: {
      type: String,
      default: "This AI analysis is for understanding only, not for medical advice. Always consult your doctor.",
    },
  },
  { timestamps: true },
)

const AiInsight = mongoose.models.AiInsight || mongoose.model<IAiInsight>("AiInsight", AiInsightSchema)

export default AiInsight
export type { IAiInsight }
