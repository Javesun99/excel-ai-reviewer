"use client"

import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { ArrowLeft, ArrowRight, Save, AlertCircle, FileText } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { useApp } from "@/context/AppContext"

const STORAGE_KEY = "ai-auditor-prompt"

const defaultPrompt = `请审核以下数据是否符合要求，判断每一行是否合规。

审核标准：
- 数据完整性：所有必填字段不能为空
- 数据格式：数值字段必须为有效数字
- 数据范围：数值必须在合理范围内
- 逻辑一致性：相关字段之间逻辑关系正确

请对每一行数据进行分析：
- 如果合规：返回 "PASS"
- 如果不合规：返回 "FAIL" 并简要说明原因

请严格按照以下格式返回结果（每行数据一行）：
PASS
或
FAIL: 原因`

export default function RulesPage() {
  const router = useRouter()
  const { state, setPrompt } = useApp()
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!state.file || state.headers.length === 0 || state.selectedColumns.length === 0) {
      router.push("/")
    }
  }, [state.file, state.headers.length, state.selectedColumns.length, router])

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      setPrompt(saved)
    } else {
      setPrompt(defaultPrompt)
    }
  }, [setPrompt])

  const handleSavePrompt = () => {
    localStorage.setItem(STORAGE_KEY, state.prompt)
  }

  const handleNext = () => {
    if (!state.prompt.trim()) {
      setError("请输入审核规则")
      return
    }
    handleSavePrompt()
    router.push("/settings")
  }

  if (!state.file || state.headers.length === 0 || state.selectedColumns.length === 0) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white dark:from-slate-950 dark:to-black">
      <div className="container mx-auto px-4 py-8">
        <div className="mx-auto max-w-4xl">
          <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 mb-6">
            <button onClick={() => router.push("/columns")} className="flex items-center gap-1 hover:text-primary transition-colors">
              <ArrowLeft className="h-4 w-4" />
              返回选择列
            </button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                配置审核规则
              </CardTitle>
              <CardDescription>
                编写 AI 审核规则，可以自定义审核标准和返回格式
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="prompt">审核规则 Prompt</Label>
                <Textarea
                  id="prompt"
                  value={state.prompt}
                  onChange={(e) => {
                    setPrompt(e.target.value)
                    setError(null)
                  }}
                  placeholder="请输入审核规则..."
                  className="min-h-[300px] font-mono text-sm"
                />
              </div>

              <div className="rounded-lg bg-slate-50 dark:bg-slate-900 p-4 space-y-2">
                <p className="text-sm font-medium">提示：</p>
                <ul className="text-sm text-slate-600 dark:text-slate-400 space-y-1 list-disc list-inside">
                  <li>当前选中的列：{state.selectedColumns.join(", ")}</li>
                  <li>数据行数：{state.data.length} 行</li>
                  <li>建议在 prompt 中明确合标的返回格式</li>
                  <li>推荐格式：PASS 或 FAIL: 原因</li>
                </ul>
              </div>

              {error && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive">
                  <AlertCircle className="h-4 w-4" />
                  <span className="text-sm">{error}</span>
                </div>
              )}

              <div className="flex justify-between gap-4">
                <Button variant="outline" onClick={handleSavePrompt}>
                  <Save className="h-4 w-4 mr-2" />
                  保存规则
                </Button>
                <div className="flex gap-4">
                  <Button variant="outline" onClick={() => router.push("/columns")}>
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    上一步
                  </Button>
                  <Button onClick={handleNext}>
                    下一步
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
