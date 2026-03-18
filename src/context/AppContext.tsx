"use client"

import { createContext, useContext, useState, useCallback, ReactNode } from "react"

export interface ExcelRow {
  [key: string]: string | number | boolean | null | undefined
}

export interface ReviewResult {
  row: number
  result: "PASS" | "FAIL"
  reason: string
}

export interface AppState {
  file: File | null
  sheetNames: string[]
  selectedSheet: string
  headers: string[]
  data: ExcelRow[]
  selectedColumns: string[]
  prompt: string
  baseUrl: string
  apiKey: string
  model: string
  concurrency: number
  retry: number
  interval: number
  reviewResults: ReviewResult[]
  isReviewing: boolean
  reviewProgress: number
}

interface AppContextType {
  state: AppState
  setFile: (file: File | null) => void
  setSheetNames: (names: string[]) => void
  setSelectedSheet: (sheet: string) => void
  setHeaders: (headers: string[]) => void
  setData: (data: ExcelRow[]) => void
  setSelectedColumns: (columns: string[]) => void
  setPrompt: (prompt: string) => void
  setBaseUrl: (url: string) => void
  setApiKey: (key: string) => void
  setModel: (model: string) => void
  setConcurrency: (num: number) => void
  setRetry: (num: number) => void
  setInterval: (interval: number) => void
  setReviewResults: (results: ReviewResult[]) => void
  addReviewResult: (result: ReviewResult) => void
  setIsReviewing: (isReviewing: boolean) => void
  setReviewProgress: (progress: number) => void
  reset: () => void
}

const defaultState: AppState = {
  file: null,
  sheetNames: [],
  selectedSheet: "",
  headers: [],
  data: [],
  selectedColumns: [],
  prompt: "",
  baseUrl: "https://api.openai.com/v1",
  apiKey: "",
  model: "gpt-3.5-turbo",
  concurrency: 5,
  retry: 3,
  interval: 500,
  reviewResults: [],
  isReviewing: false,
  reviewProgress: 0,
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(defaultState)

  const setFile = useCallback((file: File | null) => {
    setState((prev) => ({ ...prev, file }))
  }, [])

  const setSheetNames = useCallback((sheetNames: string[]) => {
    setState((prev) => ({ ...prev, sheetNames }))
  }, [])

  const setSelectedSheet = useCallback((selectedSheet: string) => {
    setState((prev) => ({ ...prev, selectedSheet }))
  }, [])

  const setHeaders = useCallback((headers: string[]) => {
    setState((prev) => ({ ...prev, headers }))
  }, [])

  const setData = useCallback((data: ExcelRow[]) => {
    setState((prev) => ({ ...prev, data }))
  }, [])

  const setSelectedColumns = useCallback((columns: string[]) => {
    setState((prev) => ({ ...prev, selectedColumns: columns }))
  }, [])

  const setPrompt = useCallback((prompt: string) => {
    setState((prev) => ({ ...prev, prompt }))
  }, [])

  const setBaseUrl = useCallback((url: string) => {
    setState((prev) => ({ ...prev, baseUrl: url }))
  }, [])

  const setApiKey = useCallback((key: string) => {
    setState((prev) => ({ ...prev, apiKey: key }))
  }, [])

  const setModel = useCallback((model: string) => {
    setState((prev) => ({ ...prev, model }))
  }, [])

  const setConcurrency = useCallback((num: number) => {
    setState((prev) => ({ ...prev, concurrency: num }))
  }, [])

  const setRetry = useCallback((num: number) => {
    setState((prev) => ({ ...prev, retry: num }))
  }, [])

  const setInterval = useCallback((interval: number) => {
    setState((prev) => ({ ...prev, interval }))
  }, [])

  const setReviewResults = useCallback((results: ReviewResult[]) => {
    setState((prev) => ({ ...prev, reviewResults: results }))
  }, [])

  const addReviewResult = useCallback((result: ReviewResult) => {
    setState((prev) => ({
      ...prev,
      reviewResults: [...prev.reviewResults, result],
    }))
  }, [])

  const setIsReviewing = useCallback((isReviewing: boolean) => {
    setState((prev) => ({ ...prev, isReviewing }))
  }, [])

  const setReviewProgress = useCallback((progress: number) => {
    setState((prev) => ({ ...prev, reviewProgress: progress }))
  }, [])

  const reset = useCallback(() => {
    setState(defaultState)
  }, [])

  return (
    <AppContext.Provider
      value={{
        state,
        setFile,
        setSheetNames,
        setSelectedSheet,
        setHeaders,
        setData,
        setSelectedColumns,
        setPrompt,
        setBaseUrl,
        setApiKey,
        setModel,
        setConcurrency,
        setRetry,
        setInterval,
        setReviewResults,
        addReviewResult,
        setIsReviewing,
        setReviewProgress,
        reset,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider")
  }
  return context
}
