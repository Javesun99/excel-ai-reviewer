"use client"

import { useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import * as XLSX from "xlsx"
import { Upload, FileSpreadsheet, ArrowRight, AlertCircle, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useApp } from "@/context/AppContext"

export default function Home() {
  const router = useRouter()
  const { state, setFile, setSheetNames, setHeaders, setData, setSelectedColumns, setSelectedSheet } = useApp()
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [showSheetSelect, setShowSheetSelect] = useState(false)

  const processFile = useCallback(
    async (file: File) => {
      setError(null)
      setIsLoading(true)

      try {
        const validTypes = [
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "application/vnd.ms-excel",
        ]
        const validExtensions = [".xlsx", ".xls"]
        const fileExtension = file.name.toLowerCase().slice(file.name.lastIndexOf("."))

        if (!validTypes.includes(file.type) && !validExtensions.some((ext) => file.name.toLowerCase().endsWith(ext))) {
          setError("请上传 Excel 文件 (.xlsx, .xls)")
          setIsLoading(false)
          return
        }

        const arrayBuffer = await file.arrayBuffer()
        const workbook = XLSX.read(arrayBuffer, { type: "array" })
        const sheetNames = workbook.SheetNames

        if (sheetNames.length === 0) {
          setError("Excel 文件中没有工作表")
          setIsLoading(false)
          return
        }

        setFile(file)
        setSheetNames(sheetNames)

        if (sheetNames.length === 1) {
          selectSheet(file, sheetNames[0])
        } else {
          setShowSheetSelect(true)
          setIsLoading(false)
        }
      } catch (err) {
        setError("文件解析失败，请确保文件格式正确")
        console.error(err)
        setIsLoading(false)
      }
    },
    [setFile, setSheetNames]
  )

  const selectSheet = useCallback(
    async (file: File, sheetName: string) => {
      setIsLoading(true)
      try {
        const arrayBuffer = await file.arrayBuffer()
        const workbook = XLSX.read(arrayBuffer, { type: "array" })
        const worksheet = workbook.Sheets[sheetName]
        const jsonData = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet)

        if (jsonData.length === 0) {
          setError("该工作表为空")
          setIsLoading(false)
          return
        }

        const headers = Object.keys(jsonData[0])

        setFile(file)
        setSelectedSheet(sheetName)
        setHeaders(headers)
        setData(jsonData as never[])
        setSelectedColumns([])
        setShowSheetSelect(false)

        router.push("/columns")
      } catch (err) {
        setError("工作表解析失败")
        console.error(err)
      } finally {
        setIsLoading(false)
      }
    },
    [setFile, setSelectedSheet, setHeaders, setData, setSelectedColumns, router]
  )

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragging(false)

      const files = e.dataTransfer.files
      if (files.length > 0) {
        processFile(files[0])
      }
    },
    [processFile]
  )

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback(() => {
    setIsDragging(false)
  }, [])

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files
      if (files && files.length > 0) {
        processFile(files[0])
      }
    },
    [processFile]
  )

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white dark:from-slate-950 dark:to-black">
      <div className="container mx-auto px-4 py-16">
        <div className="mx-auto max-w-2xl">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-5xl mb-4">
              AI 数据审核工具
            </h1>
            <p className="text-lg text-slate-600 dark:text-slate-400">
              上传 Excel 文件，AI 帮你逐行审核数据合规性
            </p>
          </div>

          {!showSheetSelect ? (
            <Card className="border-2 border-dashed border-slate-200 dark:border-slate-800">
              <CardContent className="pt-8 pb-8">
                <div
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  className={`
                    relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 transition-all cursor-pointer
                    ${isDragging ? "border-primary bg-primary/5" : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"}
                  `}
                >
                  <input
                    type="file"
                    accept=".xlsx,.xls"
                    onChange={handleFileSelect}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    disabled={isLoading}
                  />

                  <div className="flex flex-col items-center gap-4 text-center">
                    {isLoading ? (
                      <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent" />
                    ) : (
                      <div className="rounded-full bg-primary/10 p-4">
                        <Upload className="h-8 w-8 text-primary" />
                      </div>
                    )}

                    <div>
                      <p className="text-lg font-medium text-slate-900 dark:text-slate-50">
                        {isLoading ? "正在解析文件..." : "拖拽文件到此处，或点击选择"}
                      </p>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                        支持 .xlsx, .xls 格式
                      </p>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                      <FileSpreadsheet className="h-4 w-4" />
                      <span>Excel 文件</span>
                    </div>
                  </div>
                </div>

                {error && (
                  <div className="flex items-center gap-2 mt-4 p-3 rounded-lg bg-destructive/10 text-destructive">
                    <AlertCircle className="h-4 w-4" />
                    <span className="text-sm">{error}</span>
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>选择工作表</CardTitle>
                <CardDescription>
                  该 Excel 文件包含多个工作表，请选择一个进行审核
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {state.sheetNames.map((sheetName: string) => (
                    <button
                      key={sheetName}
                      onClick={() => selectSheet(state.file!, sheetName)}
                      disabled={isLoading}
                      className="flex items-center gap-3 p-4 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-primary hover:bg-primary/5 transition-all text-left"
                    >
                      <FileSpreadsheet className="h-5 w-5 text-primary" />
                      <span className="font-medium truncate">{sheetName}</span>
                    </button>
                  ))}
                </div>

                <Button variant="outline" onClick={() => { setShowSheetSelect(false); setFile(null) }}>
                  重新选择文件
                </Button>
              </CardContent>
            </Card>
          )}

          <div className="mt-8 text-center">
            <div className="flex items-center justify-center gap-2 text-sm text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs">1</span>
                上传文件
              </span>
              <ArrowRight className="h-4 w-4" />
              <span className="flex items-center gap-1">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-800 text-xs">2</span>
                选择列
              </span>
              <ArrowRight className="h-4 w-4" />
              <span className="flex items-center gap-1">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-800 text-xs">3</span>
                配置规则
              </span>
              <ArrowRight className="h-4 w-4" />
              <span className="flex items-center gap-1">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-800 text-xs">4</span>
                设置参数
              </span>
              <ArrowRight className="h-4 w-4" />
              <span className="flex items-center gap-1">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-800 text-xs">5</span>
                开始审核
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
