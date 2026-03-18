"use client"

import { useRouter } from "next/navigation"
import { useEffect, useState, useCallback, useRef } from "react"
import * as XLSX from "xlsx"
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  Download,
  Play,
  RotateCcw,
  Loader2,
  AlertCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { useApp, ReviewResult } from "@/context/AppContext"

export default function ReviewPage() {
  const router = useRouter()
  const {
    state,
    setReviewResults,
    addReviewResult,
    setIsReviewing,
    setReviewProgress,
    reset,
  } = useApp()
  const [error, setError] = useState<string | null>(null)
  const [isStarting, setIsStarting] = useState(false)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    if (
      !state.file ||
      state.headers.length === 0 ||
      state.selectedColumns.length === 0 ||
      !state.prompt
    ) {
      router.push("/")
    }
  }, [state.file, state.headers, state.selectedColumns, state.prompt, router])

  const startReview = useCallback(async () => {
    if (!state.apiKey) {
      setError("请先配置 API Key")
      return
    }

    setError(null)
    setIsStarting(true)
    setIsReviewing(true)
    setReviewResults([])
    setReviewProgress(0)
    abortRef.current = new AbortController()

    try {
      const response = await fetch("/api/review", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        signal: abortRef.current.signal,
        body: JSON.stringify({
          apiKey: state.apiKey,
          baseUrl: state.baseUrl,
          model: state.model,
          columns: state.selectedColumns,
          data: state.data,
          prompt: state.prompt,
          concurrency: state.concurrency,
          retry: state.retry,
          interval: state.interval,
        }),
      })

      if (!response.ok) {
        throw new Error(`请求失败: ${response.status}`)
      }

      if (!response.body) {
        throw new Error("无响应体")
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ""

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split("\n")
        buffer = lines.pop() || ""

        for (const line of lines) {
          if (!line.trim()) continue
          try {
            const data = JSON.parse(line)
            
            if (data.type === "progress") {
              setReviewProgress(data.progress)
              if (data.result) {
                addReviewResult(data.result as ReviewResult)
              }
            } else if (data.type === "completed") {
              setReviewResults(data.results)
              setReviewProgress(100)
            } else if (data.type === "error") {
              throw new Error(data.error)
            }
          } catch (e) {
            console.error("Parse error:", e, line)
          }
        }
      }
    } catch (err) {
      if ((err as Error).name === "AbortError") {
        return
      }
      setError(err instanceof Error ? err.message : "审核失败")
      console.error(err)
    } finally {
      setIsStarting(false)
      setIsReviewing(false)
    }
  }, [
    state.apiKey,
    state.baseUrl,
    state.selectedColumns,
    state.data,
    state.prompt,
    state.concurrency,
    state.retry,
    state.interval,
    setReviewResults,
    addReviewResult,
    setIsReviewing,
    setReviewProgress,
  ])

  const stopReview = () => {
    if (abortRef.current) {
      abortRef.current.abort()
    }
    setIsStarting(false)
    setIsReviewing(false)
  }

  const downloadResults = () => {
    const exportData = state.data.map((row, idx) => {
      const reviewResult = state.reviewResults.find((r) => r.row === idx + 1)
      return {
        ...row,
        审核结果: reviewResult?.result || "未审核",
        不合规原因: reviewResult?.reason || "",
      }
    })

    const ws = XLSX.utils.json_to_sheet(exportData)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, "审核结果")
    XLSX.writeFile(wb, `审核结果_${Date.now()}.xlsx`)
  }

  const handleRestart = () => {
    reset()
    router.push("/")
  }

  const passCount = state.reviewResults.filter((r) => r.result === "PASS").length
  const failCount = state.reviewResults.filter((r) => r.result === "FAIL").length
  const progress = state.data.length > 0
    ? Math.round((state.reviewResults.length / state.data.length) * 100)
    : 0

  if (
    !state.file ||
    state.headers.length === 0 ||
    state.selectedColumns.length === 0
  ) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white dark:from-slate-950 dark:to-black">
      <div className="container mx-auto px-4 py-8">
        <div className="mx-auto max-w-6xl">
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>审核进度</CardTitle>
              <CardDescription>
                数据行数：{state.data.length} | 选中列：{state.selectedColumns.join(", ")}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>进度</span>
                  <span>{progress}% ({state.reviewResults.length}/{state.data.length})</span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="rounded-lg bg-slate-50 dark:bg-slate-900 p-4 text-center">
                  <p className="text-2xl font-bold">{state.data.length}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">总数</p>
                </div>
                <div className="rounded-lg bg-green-50 dark:bg-green-950/30 p-4 text-center">
                  <p className="text-2xl font-bold text-green-600">{passCount}</p>
                  <p className="text-sm text-green-600">通过</p>
                </div>
                <div className="rounded-lg bg-red-50 dark:bg-red-950/30 p-4 text-center">
                  <p className="text-2xl font-bold text-red-600">{failCount}</p>
                  <p className="text-sm text-red-600">不通过</p>
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive">
                  <AlertCircle className="h-4 w-4" />
                  <span className="text-sm">{error}</span>
                </div>
              )}

              <div className="flex gap-4">
                {state.reviewResults.length === 0 ? (
                  <Button onClick={startReview} disabled={isStarting} className="flex-1">
                    {isStarting ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        审核中...
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 mr-2" />
                        开始审核
                      </>
                    )}
                  </Button>
                ) : progress >= 100 ? (
                  <>
                    <Button onClick={downloadResults} className="flex-1">
                      <Download className="h-4 w-4 mr-2" />
                      下载结果
                    </Button>
                    <Button variant="outline" onClick={handleRestart}>
                      <RotateCcw className="h-4 w-4 mr-2" />
                      重新开始
                    </Button>
                  </>
                ) : (
                  <Button onClick={startReview} disabled={isStarting} className="flex-1">
                    {isStarting ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        继续审核...
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 mr-2" />
                        继续审核
                      </>
                    )}
                  </Button>
                )}
                
                {isStarting && (
                  <Button variant="outline" onClick={stopReview}>
                    停止
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>审核结果</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
                <table className="w-full text-xs">
                  <thead className="sticky top-0 bg-white dark:bg-slate-950">
                    <tr className="border-b">
                      <th className="px-2 py-1.5 text-left font-medium text-slate-500 dark:text-slate-400 w-12">
                        行号
                      </th>
                      {state.selectedColumns.map((col) => (
                        <th
                          key={col}
                          className="px-2 py-1.5 text-left font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap"
                        >
                          {col}
                        </th>
                      ))}
                      <th className="px-2 py-1.5 text-left font-medium text-slate-500 dark:text-slate-400 w-16">
                        结果
                      </th>
                      <th className="px-2 py-1.5 text-left font-medium text-slate-500 dark:text-slate-400 max-w-[200px]">
                        原因
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {state.reviewResults.length === 0 ? (
                      <tr>
                        <td
                          colSpan={state.selectedColumns.length + 3}
                          className="px-2 py-8 text-center text-slate-500 dark:text-slate-400"
                        >
                          {isStarting ? "审核进行中，每行审核完立即显示结果..." : "点击开始审核"}
                        </td>
                      </tr>
                    ) : (
                      state.reviewResults.map((result) => {
                        const rowData = state.data[result.row - 1]
                        return (
                          <tr key={result.row} className="border-b hover:bg-slate-50 dark:hover:bg-slate-900/50">
                            <td className="px-2 py-1.5 text-slate-500 dark:text-slate-400">
                              {result.row}
                            </td>
                            {state.selectedColumns.map((col) => (
                              <td key={col} className="px-2 py-1.5 max-w-[150px] truncate" title={rowData?.[col] ? String(rowData[col]) : ""}>
                                {rowData?.[col] !== undefined && rowData?.[col] !== null
                                  ? String(rowData[col])
                                  : "-"}
                              </td>
                            ))}
                            <td className="px-2 py-1.5">
                              {result.result === "PASS" ? (
                                <span className="inline-flex items-center gap-1 text-green-600">
                                  <CheckCircle className="h-3 w-3" />
                                  通过
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-red-600">
                                  <XCircle className="h-3 w-3" />
                                  不通过
                                </span>
                              )}
                            </td>
                            <td className="px-2 py-1.5 text-slate-600 dark:text-slate-400 max-w-[200px] truncate" title={result.reason || ""}>
                              {result.reason || "-"}
                            </td>
                          </tr>
                        )
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
