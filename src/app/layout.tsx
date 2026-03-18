import type { Metadata } from "next"
import "./globals.css"
import { AppProvider } from "@/context/AppContext"

export const metadata: Metadata = {
  title: "AI 数据审核工具",
  description: "基于AI的通用数据审核工具",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="zh-CN">
      <body className="antialiased">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  )
}
