"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface TimelineItem {
  id: string
  type: "report" | "vital"
  date: string
  title: string
  description: string
  data?: any
}

export default function Timeline() {
  const router = useRouter()
  const [items, setItems] = useState<TimelineItem[]>([])
  const [loading, setLoading] = useState(true)
  const [language, setLanguage] = useState<"en" | "ur">("en")

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) {
      router.push("/login")
      return
    }

    fetchTimeline(token)
  }, [router])

  const fetchTimeline = async (token: string) => {
    try {
      const [filesRes, vitalsRes] = await Promise.all([
        fetch("/api/files/list", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch("/api/vitals/list", {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ])

      const filesData = await filesRes.json()
      const vitalsData = await vitalsRes.json()

      const timelineItems: TimelineItem[] = []

      if (filesData.files) {
        filesData.files.forEach((file: any) => {
          timelineItems.push({
            id: file._id,
            type: "report",
            date: file.uploadDate,
            title: file.fileName,
            description: file.reportType,
            data: file,
          })
        })
      }

      if (vitalsData.vitals) {
        vitalsData.vitals.forEach((vital: any) => {
          timelineItems.push({
            id: vital._id,
            type: "vital",
            date: vital.date,
            title: "Health Vitals",
            description: `BP: ${vital.bloodPressureSystolic}/${vital.bloodPressureDiastolic}, Sugar: ${vital.sugarLevel}`,
            data: vital,
          })
        })
      }

      timelineItems.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

      setItems(timelineItems)
    } catch (error) {
      console.error("Error fetching timeline:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <p className="text-gray-600">Loading timeline...</p>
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
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          {language === "en" ? "Health Timeline" : "صحت کی ٹائم لائن"}
        </h1>

        {items.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <p className="text-center text-gray-500">
                {language === "en"
                  ? "No records yet. Start by uploading a report or adding vitals."
                  : "ابھی کوئی ریکارڈ نہیں۔ رپورٹ اپ لوڈ کریں یا حیاتیاتی علامات شامل کریں۔"}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {items.map((item, index) => (
              <div key={item.id} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className={`w-4 h-4 rounded-full ${item.type === "report" ? "bg-blue-500" : "bg-green-500"}`} />
                  {index < items.length - 1 && <div className="w-1 h-12 bg-gray-300 mt-2" />}
                </div>

                <Link href={item.type === "report" ? `/report/${item.id}` : "#"} className="flex-1">
                  <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                    <CardHeader>
                      <CardTitle className="text-lg">
                        {item.type === "report" ? "📄" : "💊"} {item.title}
                      </CardTitle>
                      <CardDescription>
                        {new Date(item.date).toLocaleDateString()} • {item.description}
                      </CardDescription>
                    </CardHeader>
                    {item.type === "vital" && item.data && (
                      <CardContent>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          {item.data.bloodPressureSystolic && (
                            <div>
                              <p className="text-gray-600">{language === "en" ? "Blood Pressure" : "بلڈ پریشر"}</p>
                              <p className="font-semibold">
                                {item.data.bloodPressureSystolic}/{item.data.bloodPressureDiastolic}
                              </p>
                            </div>
                          )}
                          {item.data.sugarLevel && (
                            <div>
                              <p className="text-gray-600">{language === "en" ? "Sugar Level" : "شوگر لیول"}</p>
                              <p className="font-semibold">{item.data.sugarLevel} mg/dL</p>
                            </div>
                          )}
                          {item.data.weight && (
                            <div>
                              <p className="text-gray-600">{language === "en" ? "Weight" : "وزن"}</p>
                              <p className="font-semibold">{item.data.weight} kg</p>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    )}
                  </Card>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
