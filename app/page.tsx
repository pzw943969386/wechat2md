"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, Download } from "lucide-react"

export default function Home() {
  const [source, setSource] = useState("")
  const [url, setUrl] = useState("")
  const [loading, setLoading] = useState(false)
  const [content, setContent] = useState("")
  const [error, setError] = useState("")

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault()

    if (!source || !url) {
      setError("请选择链接来源并输入链接")
      return
    }

    setLoading(true)
    setError("")
    setContent("")

    try {
      // 模拟拉取内容的过程
      await new Promise((resolve) => setTimeout(resolve, 2000))

      // 这里应该是实际的API调用
      const mockContent = `# 文章标题

这是从 ${source} 拉取的内容示例。

## 内容概要

链接: ${url}

## 正文内容

这里是文章的正文内容，已经转换为 Markdown 格式。

- 列表项 1
- 列表项 2
- 列表项 3

**粗体文本** 和 *斜体文本* 的示例。

> 这是一个引用块的示例。

\`\`\`javascript
// 代码块示例
console.log('Hello, World!');
\`\`\`

## 结论

内容拉取完成！`

      setContent(mockContent)
    } catch (err) {
      setError("拉取内容失败，请检查链接是否正确")
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSubmit()
    }
  }

  const downloadMarkdown = () => {
    const blob = new Blob([content], { type: "text/markdown" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "article.md"
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold">微信公众号转 Markdown</h1>
          <p className="text-muted-foreground">将公众号文章转换为 Markdown 格式</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>链接设置</CardTitle>
            <CardDescription>选择链接来源并输入要转换的链接</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">链接来源</label>
              <Select value={source} onValueChange={setSource}>
                <SelectTrigger>
                  <SelectValue placeholder="请选择链接来源" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="wechat">微信公众号</SelectItem>
                  <SelectItem value="zhihu">知乎文章</SelectItem>
                  <SelectItem value="juejin">掘金文章</SelectItem>
                  <SelectItem value="csdn">CSDN博客</SelectItem>
                  <SelectItem value="other">其他来源</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">文章链接</label>
              <div className="flex gap-2">
                <Input
                  placeholder="请输入文章链接..."
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  onKeyPress={handleKeyPress}
                  disabled={loading}
                />
                <Button onClick={() => handleSubmit()} disabled={loading || !source || !url}>
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      拉取中...
                    </>
                  ) : (
                    "开始拉取"
                  )}
                </Button>
              </div>
            </div>

            {error && <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">{error}</div>}
          </CardContent>
        </Card>

        {content && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>转换结果</CardTitle>
                <CardDescription>Markdown 格式内容</CardDescription>
              </div>
              <Button variant="outline" size="sm" onClick={downloadMarkdown}>
                <Download className="w-4 h-4 mr-2" />
                下载 MD 文件
              </Button>
            </CardHeader>
            <CardContent>
              <div className="bg-muted p-4 rounded-md">
                <pre className="whitespace-pre-wrap text-sm font-mono overflow-x-auto">{content}</pre>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
