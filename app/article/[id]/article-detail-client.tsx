'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Copy, Download, ExternalLink } from 'lucide-react'
import { supabase } from '@/lib/supabase'

interface ArticleDetailClientProps {
  recordId: string
}

export default function ArticleDetailClient({ recordId }: ArticleDetailClientProps) {
  const [copied, setCopied] = useState(false)
  const [record, setRecord] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchRecord = async () => {
      try {
        const { data, error } = await supabase
          .from('scrape_records')
          .select('*')
          .eq('id', recordId)
          .single()

        if (error) {
          throw error
        }

        setRecord(data)
      } catch (err) {
        console.error('Error fetching record:', err)
        setError(err instanceof Error ? err.message : '获取文章失败')
      } finally {
        setLoading(false)
      }
    }

    fetchRecord()
  }, [recordId])

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(record.markdown_content)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('复制失败:', err)
    }
  }

  const downloadMarkdown = () => {
    const blob = new Blob([record.markdown_content], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${record.title || '文章'}-${record.id}.md`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'text-green-600 bg-green-50'
      case 'failed':
        return 'text-red-600 bg-red-50'
      case 'pending':
        return 'text-yellow-600 bg-yellow-50'
      default:
        return 'text-gray-600 bg-gray-50'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'success':
        return '成功'
      case 'failed':
        return '失败'
      case 'pending':
        return '进行中'
      default:
        return status
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">加载中...</p>
        </div>
      </div>
    )
  }

  if (error || !record) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">文章不存在</h1>
          <p className="text-gray-600 mb-6">{error || '找不到指定的文章'}</p>
          <Button
            onClick={() => window.history.back()}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            返回
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* 导航栏 */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={() => window.history.back()}
              className="flex items-center gap-2 hover:bg-gray-100 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              返回列表
            </Button>
            
            <div className="flex items-center gap-3">
              <span className={`inline-flex px-3 py-1.5 text-xs font-semibold rounded-full border ${getStatusColor(record.status)}`}>
                {getStatusText(record.status)}
              </span>
              
              {record.status === 'success' && (
                <div className="flex items-center gap-2">
                  <Button
                    onClick={copyToClipboard}
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2 hover:bg-blue-50 hover:border-blue-300 transition-colors"
                  >
                    <Copy className="w-4 h-4" />
                    {copied ? '已复制' : '复制MD'}
                  </Button>
                  <Button
                    onClick={downloadMarkdown}
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2 hover:bg-green-50 hover:border-green-300 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    下载
                  </Button>
                  <Button
                    onClick={() => window.open(record.url, '_blank')}
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2 hover:bg-purple-50 hover:border-purple-300 transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                    查看原文
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 文章内容 */}
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200/50 overflow-hidden">
          {/* 文章头部 */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-8 border-b border-gray-200">
            <div className="max-w-none">
              <h1 className="text-3xl font-bold text-gray-900 mb-4 leading-tight break-words">
                {record.title || '未命名文章'}
              </h1>
              
              {record.description && (
                <p className="text-lg text-gray-700 mb-4 leading-relaxed break-words">
                  {record.description}
                </p>
              )}
              
              {record.author && (
                <div className="flex items-center mb-4 text-gray-600">
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                  </svg>
                  <span className="font-medium">{record.author}</span>
                </div>
              )}
              
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-sm text-gray-600">
                <div className="flex items-center break-all">
                  <svg className="w-4 h-4 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                  </svg>
                  <span className="truncate max-w-md">{record.url}</span>
                </div>
                <div className="flex items-center flex-shrink-0">
                  <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                  </svg>
                  <span>{new Date(record.created_at).toLocaleString('zh-CN')}</span>
                </div>
              </div>
            </div>
            
            {record.error_message && (
              <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-xl">
                <div className="flex items-start">
                  <svg className="w-5 h-5 text-red-500 mt-0.5 mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  <div>
                    <h3 className="font-semibold text-red-800 mb-1">处理错误</h3>
                    <p className="text-sm text-red-700 break-words">{record.error_message}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {/* 文章内容区域 */}
          <div className="p-8">
            {record.markdown_content ? (
              <div className="prose prose-base max-w-none prose-headings:text-gray-900 prose-p:text-gray-700 prose-a:text-blue-600 prose-strong:text-gray-900 prose-code:text-pink-600 prose-pre:bg-gray-50 prose-pre:border prose-pre:border-gray-200">
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-6 overflow-auto">
                  <pre className="whitespace-pre-wrap font-mono text-sm leading-relaxed text-gray-800 break-words overflow-wrap-anywhere">
{record.markdown_content}
                  </pre>
                </div>
              </div>
            ) : (
              <div className="text-center py-16">
                <div className="w-20 h-20 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">暂无内容</h3>
                <p className="text-gray-500">文章内容尚未生成</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}