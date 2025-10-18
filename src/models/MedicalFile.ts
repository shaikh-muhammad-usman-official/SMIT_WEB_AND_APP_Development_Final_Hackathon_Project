import mongoose, { Schema, type Document } from "mongoose"

export interface IMedicalFile extends Document {
  userId: mongoose.Types.ObjectId
  fileName: string
  fileUrl: string
  fileType: string
  uploadDate: Date
  reportType: string
  description?: string
  createdAt: Date
  updatedAt: Date
}

const MedicalFileSchema = new Schema<IMedicalFile>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    fileName: {
      type: String,
      required: true,
    },
    fileUrl: {
      type: String,
      required: true,
    },
    fileType: {
      type: String,
      enum: ["pdf", "image", "document"],
      required: true,
    },
    uploadDate: {
      type: Date,
      required: true,
    },
    reportType: {
      type: String,
      enum: ["blood_test", "xray", "ultrasound", "prescription", "other"],
      required: true,
    },
    description: String,
  },
  { timestamps: true },
)

const MedicalFile = mongoose.models.MedicalFile || mongoose.model<IMedicalFile>("MedicalFile", MedicalFileSchema)

export default MedicalFile
export type { IMedicalFile }
