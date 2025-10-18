import mongoose, { Schema, type Document } from "mongoose"

export interface IUser extends Document {
  email: string
  password: string
  name: string
  age?: number
  gender?: string
  bloodType?: string
  allergies?: string[]
  createdAt: Date
  updatedAt: Date
}

const UserSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    age: Number,
    gender: String,
    bloodType: String,
    allergies: [String],
  },
  { timestamps: true },
)

const User = mongoose.models.User || mongoose.model<IUser>("User", UserSchema)

export default User
export type { IUser }
