"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface Insight {
  _id: string
  englishSummary: string
  urduSummary: string
  abnormalValues: string[]
  doctorQuestions: string[]
  foodsToAvoid: string[]
  recommendedFoods: string[]
  homeRemedies: string[]
  disclaimer: string
}

export default function ReportView() {
  const router = useRouter()
  const params = useParams()
  const fileId = params.id as string

  const [insight, setInsight] = useState<Insight | null>(null)
  const [loading, setLoading] = useState(true)
  const [analyzing, setAnalyzing] = useState(false)
  const [language, setLanguage] = useState<"en" | "ur">("en")
  const [error, setError] = useState("")

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) {
      router.push("/login")
      return
    }

    analyzeReport(token)
  }, [])

  const analyzeReport = async (token: string) => {
    try {
      setAnalyzing(true)
      const response = await fetch("/api/insights/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ fileId }),
      })

      const data = await response.json()

      if (response.ok) {
        setInsight(data.insight)
      } else {
        setError(data.error || "Failed to analyze report")
      }
    } catch (err) {
      setError("An error occurred while analyzing the report")
    } finally {
      setAnalyzing(false)
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <p className="text-gray-600">Loading report...</p>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <nav className="bg-white shadow">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/dashboard" className="text-blue-600 hover:underline">
            ← Back to Dashboard
          </Link>
          <button
            onClick={() => setLanguage(language === "en" ? "ur" : "en")}
            className="px-3 py-1 bg-blue-100 text-blue-600 rounded hover:bg-blue-200"
          >
            {language === "en" ? "اردو" : "EN"}
          </button>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {error && (
          <Card className="mb-6 border-red-200 bg-red-50">
            <CardContent className="pt-6">
              <p className="text-red-700">{error}</p>
            </CardContent>
          </Card>
        )}

        {analyzing && (
          <Card className="mb-6">
            <CardContent className="pt-6">
              <p className="text-center text-gray-600">🤖 AI is analyzing your report... This may take a moment.</p>
            </CardContent>
          </Card>
        )}

        {insight && (
          <Tabs defaultValue="summary" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="summary">{language === "en" ? "Summary" : "خلاصہ"}</TabsTrigger>
              <TabsTrigger value="abnormal">{language === "en" ? "Abnormal" : "غیر معمولی"}</TabsTrigger>
              <TabsTrigger value="advice">{language === "en" ? "Advice" : "مشورہ"}</TabsTrigger>
              <TabsTrigger value="questions">{language === "en" ? "Questions" : "سوالات"}</TabsTrigger>
            </TabsList>

            <TabsContent value="summary">
              <Card>
                <CardHeader>
                  <CardTitle>{language === "en" ? "Report Summary" : "رپورٹ کا خلاصہ"}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-lg mb-2">
                      {language === "en" ? "English Summary" : "انگریزی خلاصہ"}
                    </h3>
                    <p className="text-gray-700 leading-relaxed">{insight.englishSummary}</p>
                  </div>

                  <div className="border-t pt-4">
                    <h3 className="font-semibold text-lg mb-2">
                      {language === "en" ? "Roman Urdu Summary" : "رومن اردو خلاصہ"}
                    </h3>
                    <p className="text-gray-700 leading-relaxed">{insight.urduSummary}</p>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded p-4 mt-4">
                    <p className="text-sm text-blue-800">
                      <strong>⚠️ {language === "en" ? "Disclaimer" : "اہم نوٹ"}:</strong> {insight.disclaimer}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="abnormal">
              <Card>
                <CardHeader>
                  <CardTitle>{language === "en" ? "Abnormal Values" : "غیر معمولی اقدار"}</CardTitle>
                </CardHeader>
                <CardContent>
                  {insight.abnormalValues.length > 0 ? (
                    <ul className="space-y-2">
                      {insight.abnormalValues.map((value, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-red-500 mt-1">•</span>
                          <span className="text-gray-700">{value}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-gray-600">
                      {language === "en" ? "No abnormal values detected" : "کوئی غیر معمولی اقدار نہیں ملیں"}
                    </p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="advice" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>{language === "en" ? "Foods to Avoid" : "بچنے والی غذائیں"}</CardTitle>
                </CardHeader>
                <CardContent>
                  {insight.foodsToAvoid.length > 0 ? (
                    <ul className="space-y-2">
                      {insight.foodsToAvoid.map((food, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-red-500 mt-1">✗</span>
                          <span className="text-gray-700">{food}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-gray-600">
                      {language === "en" ? "No specific restrictions" : "کوئی خاص پابندی نہیں"}
                    </p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>{language === "en" ? "Recommended Foods" : "تجویز کردہ غذائیں"}</CardTitle>
                </CardHeader>
                <CardContent>
                  {insight.recommendedFoods.length > 0 ? (
                    <ul className="space-y-2">
                      {insight.recommendedFoods.map((food, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-green-500 mt-1">✓</span>
                          <span className="text-gray-700">{food}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-gray-600">
                      {language === "en" ? "No specific recommendations" : "کوئی خاص تجویز نہیں"}
                    </p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>{language === "en" ? "Home Remedies" : "گھریلو علاج"}</CardTitle>
                </CardHeader>
                <CardContent>
                  {insight.homeRemedies.length > 0 ? (
                    <ul className="space-y-2">
                      {insight.homeRemedies.map((remedy, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-amber-500 mt-1">💊</span>
                          <span className="text-gray-700">{remedy}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-gray-600">{language === "en" ? "No specific remedies" : "کوئی خاص علاج نہیں"}</p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="questions">
              <Card>
                <CardHeader>
                  <CardTitle>
                    {language === "en" ? "Questions to Ask Your Doctor" : "اپنے ڈاکٹر سے پوچھنے والے سوالات"}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {insight.doctorQuestions.length > 0 ? (
                    <ul className="space-y-3">
                      {insight.doctorQuestions.map((question, idx) => (
                        <li key={idx} className="flex items-start gap-3">
                          <span className="text-blue-500 font-bold mt-1">{idx + 1}.</span>
                          <span className="text-gray-700">{question}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-gray-600">
                      {language === "en" ? "No specific questions" : "کوئی خاص سوالات نہیں"}
                    </p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </main>
  )
}
