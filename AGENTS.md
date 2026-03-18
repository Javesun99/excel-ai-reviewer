# AGENTS.md - AI Data Auditor

## Project Overview

A Next.js-based AI data auditing tool that allows users to upload Excel files, select columns, configure custom review prompts, and batch-process data validation using OpenAI-compatible APIs.

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **UI Components**: Custom shadcn/ui-like components (in `src/components/ui/`)
- **State Management**: React Context (`src/context/AppContext.tsx`)
- **Excel Processing**: xlsx
- **Icons**: lucide-react

---

## Commands

### Development
```bash
npm run dev          # Start development server on http://localhost:3000
```

### Build
```bash
npm run build        # Build for production
npm run start        # Start production server
```

### Linting
```bash
npm run lint         # Run ESLint
```

### No Test Framework
This project does not currently have a test framework installed. If adding tests, use Vitest or Jest with React Testing Library.

---

## Code Style Guidelines

### General Rules

1. **Use `"use client"`** for any component using React hooks (useState, useEffect, useCallback, etc.)
2. **Use TypeScript** for all files - no plain JavaScript
3. **Avoid `any`** - use proper types or `unknown` when necessary
4. **Use functional components** only - no class components

### Imports

```typescript
// Group imports in this order:
import React, { useState, useEffect } from "react"           // React
import { useRouter } from "next/navigation"                  // Next.js
import { Button } from "@/components/ui/button"              // Internal components
import { Card, CardContent } from "@/components/ui/card"     // More components
import { useApp } from "@/context/AppContext"               // Context
import { SomeIcon, AnotherIcon } from "lucide-react"        // Third-party
import { cn } from "@/lib/utils"                             // Lib utilities
```

- Use the `@/` alias for `src/` directory
- Group imports by type (React, Next.js, Internal, Third-party, Lib)
- Sort alphabetically within groups

### Naming Conventions

- **Components**: PascalCase (`ReviewPage`, `ExcelUploader`)
- **Functions**: camelCase (`handleFileSelect`, `processBatch`)
- **Constants**: UPPER_SNAKE_CASE or camelCase with prefix (`API_KEY_STORAGE`)
- **Files**: kebab-case for pages (`columns/page.tsx`), PascalCase for components
- **Types/Interfaces**: PascalCase (`AppState`, `ReviewResult`)

### Component Structure

```typescript
"use client"

import { useState, useCallback } from "react"
import { SomeIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useApp } from "@/context/AppContext"

interface Props {
  title: string
  onSubmit: (data: DataType) => void
}

export default function ComponentName({ title, onSubmit }: Props) {
  const router = useRouter()
  const { state, setSomeValue } = useApp()
  const [localState, setLocalState] = useState("")

  // Effects
  useEffect(() => {
    // cleanup
  }, [dependency])

  // Handlers
  const handleAction = useCallback(() => {
    // implementation
  }, [dependencies])

  // Render
  return (
    <div>
      <Button onClick={handleAction}>{title}</Button>
    </div>
  )
}
```

### Tailwind CSS

- Use Tailwind utility classes for all styling
- Follow consistent class ordering: layout → spacing → sizing → visual → states
- Use dark mode classes when needed: `dark:bg-slate-900`
- Keep classes readable, break long lines after 3-4 classes

### Error Handling

- Use try/catch for async operations
- Set error state and display user-friendly messages
- Log errors to console with context
- Never expose sensitive information in error messages

```typescript
try {
  const result = await fetchData()
  setData(result)
} catch (error) {
  console.error("Failed to fetch data:", error)
  setError("数据加载失败，请重试")
}
```

### Context Usage

- Use `useApp` hook from `@/context/AppContext` for global state
- Don't modify context directly - use setter functions
- Keep context minimal - only share truly global state

### API Routes (Next.js)

- Use `NextRequest` and `NextResponse` from `next/server`
- Always validate input parameters
- Return proper HTTP status codes
- Use streaming for long-running operations

```typescript
import { NextRequest, NextResponse } from "next/server"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    // validation
    // processing
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error:", error)
    return NextResponse.json({ error: "Message" }, { status: 500 })
  }
}
```

---

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes
│   │   └── review/        # Review API endpoint
│   ├── columns/           # Column selection page
│   ├── rules/             # Rules configuration page
│   ├── settings/          # Settings page
│   ├── review/            # Review results page
│   ├── layout.tsx
│   ├── page.tsx          # Home/upload page
│   └── globals.css
├── components/
│   └── ui/               # Reusable UI components (shadcn-style)
├── context/
│   └── AppContext.tsx    # Global state management
└── lib/
    └── utils.ts          # Utility functions (cn helper)
```

---

## Key Patterns

### State Management
- Global state via React Context (`AppContext.tsx`)
- Local state with `useState` for component-specific data
- Use `useCallback` for event handlers to prevent unnecessary re-renders

### Excel Processing
- Use `xlsx` library for reading/writing Excel files
- Parse with `XLSX.utils.sheet_to_json`
- Export with `XLSX.utils.json_to_sheet`

### Streaming Responses
- Use `ReadableStream` for streaming API responses
- Send JSON messages with newlines as delimiters
- Handle both progress updates and final results

---

## ESLint Configuration

The project uses Next.js ESLint config with TypeScript support. Run `npm run lint` to check for issues.

---

## Notes

- This is a Chinese-language application (UI text in Simplified Chinese)
- API Key and Base URL are stored in localStorage for convenience
- The review API supports streaming for real-time progress updates
