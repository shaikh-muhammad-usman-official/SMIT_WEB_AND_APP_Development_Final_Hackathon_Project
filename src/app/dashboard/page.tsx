"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface MedicalFile {
  _id: string
  fileName: string
  reportType: string
  uploadDate: string
  description?: string
}

interface Vital {
  _id: string
  date: string
  bloodPressureSystolic?: number
  bloodPressureDiastolic?: number
  sugarLevel?: number
  weight?: number
  notes?: string
}

export default function Dashboard() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [files, setFiles] = useState<MedicalFile[]>([])
  const [vitals, setVitals] = useState<Vital[]>([])
  const [loading, setLoading] = useState(true)
  const [language, setLanguage] = useState<"en" | "ur">("en")

  useEffect(() => {
    const token = localStorage.getItem("token")
    const userData = localStorage.getItem("user")

    if (!token) {
      router.push("/login")
      return
    }

    setUser(userData ? JSON.parse(userData) : null)
    fetchFiles(token)
    fetchVitals(token)
  }, [router])

  const fetchFiles = async (token: string) => {
    try {
      const response = await fetch("/api/files/list", {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await response.json()
      if (response.ok) {
        setFiles(data.files)
      }
    } catch (error) {
      console.error("Error fetching files:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchVitals = async (token: string) => {
    try {
      const response = await fetch("/api/vitals/list", {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await response.json()
      if (response.ok) {
        setVitals(data.vitals)
      }
    } catch (error) {
      console.error("Error fetching vitals:", error)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    router.push("/")
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <p className="text-gray-600">Loading...</p>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <nav className="bg-white shadow">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-blue-600">HealthMate</h1>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setLanguage(language === "en" ? "ur" : "en")}
              className="px-3 py-1 bg-blue-100 text-blue-600 rounded hover:bg-blue-200"
            >
              {language === "en" ? "اردو" : "EN"}
            </button>
            <span className="text-gray-600">{user?.name}</span>
            <Button variant="outline" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          <Link href="/upload-report">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <CardTitle className="text-lg">📁 Upload Report</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">Upload medical reports and prescriptions</p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/add-vitals">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <CardTitle className="text-lg">➕ Add Vitals</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">Manually track your health readings</p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/timeline">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <CardTitle className="text-lg">📊 Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">View your complete health history</p>
              </CardContent>
            </Card>
          </Link>
        </div>

        <Tabs defaultValue="reports" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="reports">{language === "en" ? "Medical Reports" : "طبی رپورٹس"}</TabsTrigger>
            <TabsTrigger value="vitals">{language === "en" ? "Vitals" : "حیاتیاتی علامات"}</TabsTrigger>
          </TabsList>

          <TabsContent value="reports" className="space-y-4">
            {files.length === 0 ? (
              <Card>
                <CardContent className="pt-6">
                  <p className="text-center text-gray-500">
                    {language === "en" ? "No reports uploaded yet" : "ابھی کوئی رپورٹ اپ لوڈ نہیں کی گئی"}
                  </p>
                </CardContent>
              </Card>
            ) : (
              files.map((file) => (
                <Link key={file._id} href={`/report/${file._id}`}>
                  <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                    <CardHeader>
                      <CardTitle className="text-lg">{file.fileName}</CardTitle>
                      <CardDescription>
                        {file.reportType} • {new Date(file.uploadDate).toLocaleDateString()}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-gray-600">{file.description || "No description"}</p>
                    </CardContent>
                  </Card>
                </Link>
              ))
            )}
          </TabsContent>

          <TabsContent value="vitals" className="space-y-4">
            {vitals.length === 0 ? (
              <Card>
                <CardContent className="pt-6">
                  <p className="text-center text-gray-500">
                    {language === "en" ? "No vitals recorded yet" : "ابھی کوئی حیاتیاتی علامات ریکارڈ نہیں کی گئیں"}
                  </p>
                </CardContent>
              </Card>
            ) : (
              vitals.map((vital) => (
                <Card key={vital._id}>
                  <CardHeader>
                    <CardTitle className="text-lg">{new Date(vital.date).toLocaleDateString()}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4">
                      {vital.bloodPressureSystolic && (
                        <div>
                          <p className="text-sm text-gray-600">{language === "en" ? "Blood Pressure" : "بلڈ پریشر"}</p>
                          <p className="text-lg font-semibold">
                            {vital.bloodPressureSystolic}/{vital.bloodPressureDiastolic}
                          </p>
                        </div>
                      )}
                      {vital.sugarLevel && (
                        <div>
                          <p className="text-sm text-gray-600">{language === "en" ? "Sugar Level" : "شوگر لیول"}</p>
                          <p className="text-lg font-semibold">{vital.sugarLevel} mg/dL</p>
                        </div>
                      )}
                      {vital.weight && (
                        <div>
                          <p className="text-sm text-gray-600">{language === "en" ? "Weight" : "وزن"}</p>
                          <p className="text-lg font-semibold">{vital.weight} kg</p>
                        </div>
                      )}
                    </div>
                    {vital.notes && <p className="text-gray-600 mt-4 text-sm">{vital.notes}</p>}
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>
    </main>
  )
}
