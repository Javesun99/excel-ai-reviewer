"use client"

import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { ArrowLeft, ArrowRight, Check, FileSpreadsheet, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { useApp } from "@/context/AppContext"

export default function ColumnsPage() {
  const router = useRouter()
  const { state, setSelectedColumns } = useApp()
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!state.file || state.headers.length === 0) {
      router.push("/")
    }
  }, [state.file, state.headers.length, router])

  const handleColumnToggle = (column: string) => {
    setError(null)
    if (state.selectedColumns.includes(column)) {
      setSelectedColumns(state.selectedColumns.filter((c) => c !== column))
    } else {
      setSelectedColumns([...state.selectedColumns, column])
    }
  }

  const handleSelectAll = () => {
    setSelectedColumns(state.headers)
  }

  const handleDeselectAll = () => {
    setSelectedColumns([])
  }

  const handleNext = () => {
    if (state.selectedColumns.length === 0) {
      setError("请至少选择一列作为审核数据")
      return
    }
    router.push("/rules")
  }

  const previewData = state.data.slice(0, 5)

  if (!state.file || state.headers.length === 0) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white dark:from-slate-950 dark:to-black">
      <div className="container mx-auto px-4 py-8">
        <div className="mx-auto max-w-4xl">
          <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 mb-6">
            <button onClick={() => router.push("/")} className="flex items-center gap-1 hover:text-primary transition-colors">
              <ArrowLeft className="h-4 w-4" />
              返回上传
            </button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileSpreadsheet className="h-5 w-5" />
                选择审核列
              </CardTitle>
              <CardDescription>
                从表头中选择需要审核的列，数据将按选中列进行审核
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-4">
                <Button variant="outline" size="sm" onClick={handleSelectAll}>
                  全选
                </Button>
                <Button variant="outline" size="sm" onClick={handleDeselectAll}>
                  取消全选
                </Button>
                <span className="text-sm text-slate-500 dark:text-slate-400">
                  已选择 {state.selectedColumns.length} / {state.headers.length} 列
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {state.headers.map((column) => (
                  <label
                    key={column}
                    className={`
                      flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all min-w-0
                      ${
                        state.selectedColumns.includes(column)
                          ? "border-primary bg-primary/5"
                          : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                      }
                    `}
                  >
                    <Checkbox
                      checked={state.selectedColumns.includes(column)}
                      onCheckedChange={() => handleColumnToggle(column)}
                      className="shrink-0"
                    />
                    <span className="text-sm font-medium truncate flex-1" title={column}>
                      {column}
                    </span>
                  </label>
                ))}
              </div>

              {error && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive">
                  <AlertCircle className="h-4 w-4" />
                  <span className="text-sm">{error}</span>
                </div>
              )}

              <div className="rounded-lg border overflow-hidden">
                <div className="bg-slate-50 dark:bg-slate-900 px-4 py-2 border-b">
                  <span className="text-sm font-medium">数据预览（前5行）</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-900">
                      <tr className="border-b">
                        <th className="px-2 py-2 text-left font-medium text-slate-500 dark:text-slate-400 w-10">#</th>
                        {state.headers.map((header) => (
                          <th
                            key={header}
                            className={`px-2 py-2 text-left font-medium whitespace-nowrap min-w-[120px] ${
                              state.selectedColumns.includes(header)
                                ? "text-primary bg-primary/5"
                                : "text-slate-500 dark:text-slate-400"
                            }`}
                          >
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {previewData.map((row, idx) => (
                        <tr key={idx} className="border-b last:border-0 hover:bg-slate-50 dark:hover:bg-slate-900/50">
                          <td className="px-2 py-2 text-slate-500 dark:text-slate-400">{idx + 1}</td>
                          {state.headers.map((header) => (
                            <td
                              key={header}
                              className={`px-2 py-2 max-w-[200px] truncate ${
                                state.selectedColumns.includes(header)
                                  ? "bg-primary/5"
                                  : ""
                              }`}
                              title={row[header] !== undefined && row[header] !== null ? String(row[header]) : ""}
                            >
                              {row[header] !== undefined && row[header] !== null
                                ? String(row[header])
                                : "-"}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex justify-end gap-4">
                <Button variant="outline" onClick={() => router.push("/")}>
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  上一步
                </Button>
                <Button onClick={handleNext}>
                  下一步
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
