"use client"

import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { ArrowLeft, ArrowRight, Settings, AlertCircle, Key, Globe, Zap, RotateCcw, Timer } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { useApp } from "@/context/AppContext"

const API_KEY_STORAGE = "ai-auditor-api-key"
const BASE_URL_STORAGE = "ai-auditor-base-url"

export default function SettingsPage() {
  const router = useRouter()
  const { state, setApiKey, setBaseUrl, setModel, setConcurrency, setRetry, setInterval } = useApp()
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!state.file || state.headers.length === 0 || state.selectedColumns.length === 0) {
      router.push("/")
    }
  }, [state.file, state.headers.length, state.selectedColumns.length, router])

  useEffect(() => {
    const savedApiKey = localStorage.getItem(API_KEY_STORAGE)
    const savedBaseUrl = localStorage.getItem(BASE_URL_STORAGE)
    if (savedApiKey) setApiKey(savedApiKey)
    if (savedBaseUrl) setBaseUrl(savedBaseUrl)
  }, [setApiKey, setBaseUrl])

  const handleSaveSettings = () => {
    localStorage.setItem(API_KEY_STORAGE, state.apiKey)
    localStorage.setItem(BASE_URL_STORAGE, state.baseUrl)
  }

  const handleStartReview = () => {
    if (!state.apiKey.trim()) {
      setError("请输入 API Key")
      return
    }
    handleSaveSettings()
    router.push("/review")
  }

  const concurrencyOptions = [1, 3, 5, 10, 20]
  const retryOptions = [0, 1, 2, 3, 4, 5]

  if (!state.file || state.headers.length === 0 || state.selectedColumns.length === 0) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white dark:from-slate-950 dark:to-black">
      <div className="container mx-auto px-4 py-8">
        <div className="mx-auto max-w-2xl">
          <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 mb-6">
            <button onClick={() => router.push("/rules")} className="flex items-center gap-1 hover:text-primary transition-colors">
              <ArrowLeft className="h-4 w-4" />
              返回规则配置
            </button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                配置 API 参数
              </CardTitle>
              <CardDescription>
                设置 OpenAI API 连接参数和请求控制
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="baseUrl" className="flex items-center gap-2">
                  <Globe className="h-4 w-4" />
                  Base URL
                </Label>
                <Input
                  id="baseUrl"
                  type="url"
                  value={state.baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                  placeholder="https://api.openai.com/v1"
                />
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  第三方兼容 API 地址，如使用官方 API 保持默认
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="apiKey" className="flex items-center gap-2">
                  <Key className="h-4 w-4" />
                  API Key <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="apiKey"
                  type="password"
                  value={state.apiKey}
                  onChange={(e) => {
                    setApiKey(e.target.value)
                    setError(null)
                  }}
                  placeholder="sk-..."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="model" className="flex items-center gap-2">
                  模型 ID <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="model"
                  value={state.model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="gpt-3.5-turbo"
                />
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  如：gpt-3.5-turbo, gpt-4, gpt-4o 等
                </p>
              </div>

              <div className="space-y-4 pt-4 border-t">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Zap className="h-4 w-4" />
                    并发数：{state.concurrency}
                  </Label>
                  <div className="flex gap-2">
                    {concurrencyOptions.map((num) => (
                      <Button
                        key={num}
                        variant={state.concurrency === num ? "default" : "outline"}
                        size="sm"
                        onClick={() => setConcurrency(num)}
                      >
                        {num}
                      </Button>
                    ))}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    同时发送的请求数量，并发越高速度越快但可能触发限流
                  </p>
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <RotateCcw className="h-4 w-4" />
                    失败重试次数：{state.retry}
                  </Label>
                  <div className="flex gap-2">
                    {retryOptions.map((num) => (
                      <Button
                        key={num}
                        variant={state.retry === num ? "default" : "outline"}
                        size="sm"
                        onClick={() => setRetry(num)}
                      >
                        {num}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Timer className="h-4 w-4" />
                    请求间隔：{state.interval}ms
                  </Label>
                  <Slider
                    defaultValue={[state.interval]}
                    max={5000}
                    step={100}
                    onValueChange={(vals) => setInterval(vals[0])}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>0ms（无间隔）</span>
                    <span>5000ms（5秒）</span>
                  </div>
                </div>
              </div>

              <div className="rounded-lg bg-slate-50 dark:bg-slate-900 p-4">
                <p className="text-sm font-medium mb-2">审核概览</p>
                <div className="text-sm text-slate-600 dark:text-slate-400 space-y-1">
                  <p>数据文件：{state.file?.name}</p>
                  <p>审核列数：{state.selectedColumns.length}</p>
                  <p>数据行数：{state.data.length}</p>
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive">
                  <AlertCircle className="h-4 w-4" />
                  <span className="text-sm">{error}</span>
                </div>
              )}

              <div className="flex justify-end gap-4">
                <Button variant="outline" onClick={() => router.push("/rules")}>
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  上一步
                </Button>
                <Button onClick={handleStartReview}>
                  开始审核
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
