'use client'

import { useState, useEffect } from 'react'
import { Loader2, Sparkles, Copy, Download, ChevronDown, Star } from 'lucide-react'
import { Prompt } from '@/lib/supabase'
import { useAuth } from '@/contexts/auth-context'

export default function AiWritingClient() {
  const { user, loading } = useAuth()
  const [selectedPrompt, setSelectedPrompt] = useState<Prompt | null>(null)
  const [content, setContent] = useState('')
  const [generatedContent, setGeneratedContent] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [prompts, setPrompts] = useState<Prompt[]>([])
  const [showPromptSelector, setShowPromptSelector] = useState(false)

  useEffect(() => {
    if (user?.email) {
      loadPromptsForUser(user.email)
    }
  }, [user])

  const loadPromptsForUser = async (userEmail: string) => {
    try {
      const params = new URLSearchParams({
        userId: userEmail
      })
      const response = await fetch(`/api/prompts?${params.toString()}`)
      if (response.ok) {
        const data = await response.json()
        setPrompts(data.prompts || [])
      } else {
        console.error('AI Writing - Failed to load prompts:', response.status, response.statusText)
      }
    } catch (error) {
      console.error('AI Writing - Failed to load prompts:', error)
    }
  }

  const loadPrompts = async () => {
    if (!user?.email) {
      return
    }
    
    await loadPromptsForUser(user.email)
  }

  const selectPrompt = async (prompt: Prompt) => {
    setSelectedPrompt(prompt)
    setShowPromptSelector(false)
    
    // Increment usage count
    try {
      await fetch(`/api/prompts/${prompt.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          usage_count: (prompt.usage_count || 0) + 1
        }),
      })
      // Reload prompts to update usage count
      loadPrompts()
    } catch (error) {
      console.error('Failed to update prompt usage:', error)
    }
  }

  const handleGenerate = async () => {
    if (!selectedPrompt) return

    setIsLoading(true)
    try {
      const response = await fetch('/api/generate-content', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          prompt: selectedPrompt.content.trim(),
          content: content.trim()
        }),
      })

      if (!response.ok) {
        throw new Error('生成失败')
      }

      const data = await response.json()
      setGeneratedContent(data.content)
    } catch (error) {
      console.error('Error generating content:', error)
      alert('生成内容失败，请重试')
    } finally {
      setIsLoading(false)
    }
  }

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(generatedContent)
      alert('内容已复制到剪贴板')
    } catch (error) {
      console.error('Failed to copy:', error)
      alert('复制失败')
    }
  }

  const downloadAsMarkdown = () => {
    const blob = new Blob([generatedContent], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'ai-generated-content.md'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Sparkles className="w-8 h-8 text-purple-600" />
              <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                AI 智能写作
              </h1>
            </div>
            <p className="text-gray-600 dark:text-gray-400">
              使用 AI 帮助您创作高质量的内容，支持多种文体和风格
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Input Section */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
              <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-4">
                写作输入
              </h2>
              
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                      选择提示词
                    </label>
                    {user && (
                      <button
                        onClick={loadPrompts}
                        className="text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400"
                      >
                        刷新 ({prompts.length})
                      </button>
                    )}
                  </div>
                  {user && prompts.length > 0 ? (
                    <div className="relative">
                      <button
                        onClick={() => setShowPromptSelector(!showPromptSelector)}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-left flex items-center justify-between hover:border-purple-500 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      >
                        <span className={selectedPrompt ? "text-gray-900 dark:text-gray-100" : "text-gray-500 dark:text-gray-400"}>
                          {selectedPrompt ? selectedPrompt.title : "请选择一个提示词..."}
                        </span>
                        <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${showPromptSelector ? 'rotate-180' : ''}`} />
                      </button>
                      
                      {showPromptSelector && (
                        <div className="absolute w-full top-full mt-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-10 max-h-60 overflow-y-auto">
                          {prompts.map((savedPrompt) => (
                            <button
                              key={savedPrompt.id}
                              onClick={() => selectPrompt(savedPrompt)}
                              className="w-full text-left px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 border-b border-gray-100 dark:border-gray-700 last:border-b-0"
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2">
                                    <span className="font-medium text-sm text-gray-900 dark:text-gray-100">
                                      {savedPrompt.title}
                                    </span>
                                    {savedPrompt.is_favorite && (
                                      <Star className="w-3 h-3 text-yellow-500 fill-current" />
                                    )}
                                  </div>
                                  {savedPrompt.description && (
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
                                      {savedPrompt.description}
                                    </p>
                                  )}
                                  <div className="flex items-center gap-2 mt-2">
                                    {savedPrompt.category && (
                                      <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-400 text-xs rounded-full">
                                        {savedPrompt.category}
                                      </span>
                                    )}
                                    {savedPrompt.usage_count && savedPrompt.usage_count > 0 && (
                                      <span className="text-xs text-gray-400">
                                        {savedPrompt.usage_count} 次
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="px-4 py-8 border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700 text-center">
                      <p className="text-gray-500 dark:text-gray-400">
                        {!user ? "请先登录以查看和使用提示词" : "暂无可用的提示词，请先到提示词管理页面创建"}
                      </p>
                    </div>
                  )}
                  {selectedPrompt && (
                    <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">已选择的提示词内容：</p>
                      <p className="text-sm text-gray-800 dark:text-gray-200 line-clamp-3">{selectedPrompt.content}</p>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    内容
                  </label>
                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="请输入需要处理或改写的内容..."
                    rows={8}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-white resize-none"
                  />
                </div>
                
                <button
                  onClick={handleGenerate}
                  disabled={isLoading || !selectedPrompt}
                  className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium py-3 px-6 rounded-xl hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      生成中...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      开始创作
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Output Section */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200">
                  生成内容
                </h2>
                {generatedContent && (
                  <div className="flex gap-2">
                    <button
                      onClick={copyToClipboard}
                      className="p-2 text-gray-500 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded-lg transition-colors"
                      title="复制到剪贴板"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      onClick={downloadAsMarkdown}
                      className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                      title="下载为 Markdown"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
              
              <div className="min-h-[300px]">
                {generatedContent ? (
                  <div className="prose prose-gray dark:prose-invert max-w-none">
                    <pre className="whitespace-pre-wrap text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                      {generatedContent}
                    </pre>
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-[300px] text-gray-400 dark:text-gray-500">
                    <div className="text-center">
                      <Sparkles className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>在左侧输入您的写作提示，然后点击"开始创作"</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}