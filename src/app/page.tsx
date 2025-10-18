"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function Home() {
  const router = useRouter()
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem("token")
    setIsLoggedIn(!!token)
  }, [])

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">HealthMate</h1>
          <p className="text-xl text-gray-600 mb-2">Sehat ka Smart Dost</p>
          <p className="text-lg text-gray-500">Your AI-Powered Personal Health Companion</p>
        </div>

        {!isLoggedIn ? (
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-12">
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle>Get Started</CardTitle>
                <CardDescription>Create your health vault today</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-6">
                  Sign up to start managing your medical reports and health records securely.
                </p>
                <Link href="/register">
                  <Button className="w-full bg-blue-600 hover:bg-blue-700">Register Now</Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle>Already a Member?</CardTitle>
                <CardDescription>Access your health vault</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-6">
                  Log in to view your reports, get AI insights, and track your vitals.
                </p>
                <Link href="/login">
                  <Button variant="outline" className="w-full bg-transparent">
                    Login
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="text-center">
            <Link href="/dashboard">
              <Button className="bg-blue-600 hover:bg-blue-700 text-lg px-8 py-6">Go to Dashboard</Button>
            </Link>
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto mt-16">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">📁 Upload Reports</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">Upload your medical reports, prescriptions, and test results securely.</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">🤖 AI Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">Get instant AI-powered summaries in English and Roman Urdu.</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">📊 Track Vitals</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">Manually add and track your blood pressure, sugar, weight, and more.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  )
}
