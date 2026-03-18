import { NextRequest, NextResponse } from "next/server"

export const runtime = "nodejs"
export const maxDuration = 300

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      apiKey,
      baseUrl,
      model,
      columns,
      data,
      prompt,
      concurrency = 5,
      retry = 3,
      interval = 500,
    } = body

    console.log("Starting review:", { rowCount: data.length, concurrency, interval, model })

    if (!apiKey || !columns || !data || !prompt || !model) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    const encoder = new TextEncoder()
    const stream = new ReadableStream({
      async start(controller) {
        const results: Array<{ row: number; result: string; reason: string }> = []

        const sendProgress = (progress: number, result?: { row: number; result: string; reason: string }) => {
          const message = JSON.stringify({ type: "progress", progress, result }) + "\n"
          controller.enqueue(encoder.encode(message))
        }

        const processBatch = async (
          batch: Array<{ index: number; row: Record<string, unknown> }>
        ) => {
          const promises = batch.map(async ({ index, row }) => {
            let lastError: Error | null = null

            for (let attempt = 0; attempt <= retry; attempt++) {
              try {
                const reviewData = columns
                  .map((col: string) => `${col}: ${row[col]}`)
                  .join("\n")

                const fullPrompt = `${prompt}\n\n待审核数据：\n${reviewData}`

                const response = await fetch(`${baseUrl}/chat/completions`, {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${apiKey}`,
                  },
                  body: JSON.stringify({
                    model,
                    messages: [
                      { role: "system", content: "你是一个数据审核助手，只返回 PASS 或 FAIL:原因，不要有其他内容。" },
                      { role: "user", content: fullPrompt },
                    ],
                    temperature: 0.3,
                    max_tokens: 200,
                  }),
                })

                if (!response.ok) {
                  const errorText = await response.text()
                  throw new Error(`API error: ${response.status} - ${errorText}`)
                }

                const responseData = await response.json()
                const content = responseData.choices?.[0]?.message?.content || ""

                let result = "FAIL"
                let reason = "无法解析结果"

                const passMatch = content.match(/^\s*PASS\s*$/i)
                const failMatch = content.match(/FAIL[:：]\s*(.+)/i)

                if (passMatch) {
                  result = "PASS"
                  reason = ""
                } else if (failMatch) {
                  result = "FAIL"
                  reason = failMatch[1].trim()
                } else if (content.toLowerCase().includes("pass") && !content.toLowerCase().includes("fail")) {
                  result = "PASS"
                  reason = ""
                } else if (content.toLowerCase().includes("fail")) {
                  result = "FAIL"
                  reason = content.substring(0, 200)
                }

                const rowResult = {
                  row: index + 1,
                  result,
                  reason,
                }
                results.push(rowResult)
                sendProgress(Math.round((results.length / data.length) * 100), rowResult)

                return
              } catch (error) {
                lastError = error as Error
                if (attempt < retry) {
                  await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)))
                }
              }
            }

            const rowResult = {
              row: index + 1,
              result: "FAIL",
              reason: `审核失败: ${lastError?.message || "未知错误"}`,
            }
            results.push(rowResult)
            sendProgress(Math.round((results.length / data.length) * 100), rowResult)
          })

          await Promise.all(promises)
        }

        try {
          const batches: Array<Array<{ index: number; row: Record<string, unknown> }>> = []
          for (let i = 0; i < data.length; i += concurrency) {
            batches.push(
              data.slice(i, i + concurrency).map((row: Record<string, unknown>, idx: number) => ({
                index: i + idx,
                row,
              }))
            )
          }

          for (const batch of batches) {
            await processBatch(batch)
            if (interval > 0) {
              await new Promise((resolve) => setTimeout(resolve, interval))
            }
          }

          results.sort((a, b) => a.row - b.row)

          const finalMessage = JSON.stringify({ type: "completed", results }) + "\n"
          controller.enqueue(encoder.encode(finalMessage))
        } catch (error) {
          console.error("Processing error:", error)
          const errorMessage = JSON.stringify({ type: "error", error: String(error) }) + "\n"
          controller.enqueue(encoder.encode(errorMessage))
        }

        controller.close()
      },
    })

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    })
  } catch (error) {
    console.error("Route error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
