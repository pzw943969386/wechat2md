'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Download, Copy, ExternalLink, Edit, Globe, FileText, CheckCircle, AlertCircle } from 'lucide-react';

interface ScrapeResult {
  markdown: string;
  url: string;
  timestamp: string;
  title?: string;
  author?: string;
  publishTime?: string;
  wordCount?: number;
}


export default function WechatScraper() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ScrapeResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const handleScrape = async () => {
    if (!url.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      // 获取当前用户的session
      const { data: { user }, error } = await supabase.auth.getUser();
      
      if (error || !user) {
        throw new Error('请先登录');
      }

      // 获取session token
      const { data: { session } } = await supabase.auth.getSession();
      
      const response = await fetch('/api/scrape', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token || ''}`,
        },
        body: JSON.stringify({ url }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || '抓取文章失败');
      }

      setResult(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '发生错误');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async () => {
    if (result) {
      try {
        await navigator.clipboard.writeText(result.markdown);
        // 创建Toast通知
        const toast = document.createElement('div');
        toast.className = 'fixed top-4 right-4 bg-green-600 text-white px-4 py-2 rounded-lg shadow-lg z-50 text-sm font-medium';
        toast.textContent = '✓ 已复制到剪贴板';
        document.body.appendChild(toast);
        
        setTimeout(() => {
          toast.classList.add('opacity-0', 'transform', 'translate-x-full');
          setTimeout(() => document.body.removeChild(toast), 300);
        }, 2000);
      } catch (err) {
        console.error('复制失败:', err);
        alert('复制失败，请手动复制');
      }
    }
  };

  const downloadMarkdown = () => {
    if (result) {
      const blob = new Blob([result.markdown], { type: 'text/markdown' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${result.title || '微信公众号文章'}-${Date.now()}.md`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  const handleRewrite = () => {
    if (result) {
      // 使用sessionStorage存储数据，避免URL过长
      const dataId = `article_${Date.now()}`;
      sessionStorage.setItem(dataId, JSON.stringify(result));
      // 当前页面跳转，不打开新标签页
      window.location.href = `/rewrite?id=${dataId}`;
    }
  };

  
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-6 sm:py-8">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          {/* 页面头部 */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl mb-4">
              <Globe className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent mb-3">
              在线文章抓取
            </h1>
            <p className="text-gray-600 text-base sm:text-lg max-w-2xl mx-auto">
              快速将微信公众号文章转换为精美的 Markdown 格式，支持实时在线处理
            </p>
          </div>

          {/* 输入区域 */}
          <Card className="mb-8 shadow-lg border-0">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <FileText className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <CardTitle className="text-xl">文章链接输入</CardTitle>
                  <CardDescription className="text-base">
                    请输入微信公众号文章链接，系统将自动抓取并转换
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <Input
                    placeholder="https://mp.weixin.qq.com/s/..."
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleScrape()}
                    disabled={loading}
                    className="h-12 text-base focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  />
                </div>
                <Button 
                  onClick={handleScrape} 
                  disabled={loading || !url.trim()}
                  className="h-12 px-8 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium shadow-lg hover:shadow-xl transition-all duration-200"
                  size="lg"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      抓取中...
                    </>
                  ) : (
                    <>
                      <Globe className="w-5 h-5 mr-2" />
                      开始抓取
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

        {/* 错误提示 */}
        {error && (
          <Card className="mb-6 border-red-200 bg-red-50 shadow-md">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-red-800 mb-1">抓取失败</p>
                  <p className="text-sm text-red-700 leading-relaxed">{error}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* 成功提示和结果 */}
        {result && (
          <div className="space-y-6">
            {/* 成功提示 */}
            <Card className="border-green-200 bg-gradient-to-r from-green-50 to-emerald-50 shadow-md">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-green-800">抓取成功！</p>
                    <p className="text-xs text-green-700">
                      文章已成功转换为 Markdown 格式，可以复制或下载使用
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 文章信息 */}
            <Card className="shadow-lg border-0">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-600" />
                  文章信息
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {result.title && (
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                      <span className="text-sm font-medium text-gray-700 min-w-[60px]">标题：</span>
                      <span className="text-sm text-gray-900 font-medium">{result.title}</span>
                    </div>
                  )}
                  {result.author && (
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                      <span className="text-sm font-medium text-gray-700 min-w-[60px]">作者：</span>
                      <span className="text-sm text-gray-900">{result.author}</span>
                    </div>
                  )}
                  {result.publishTime && (
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                      <span className="text-sm font-medium text-gray-700 min-w-[60px]">时间：</span>
                      <span className="text-sm text-gray-900">{result.publishTime}</span>
                    </div>
                  )}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                    <span className="text-sm font-medium text-gray-700 min-w-[60px]">链接：</span>
                    <span className="text-sm text-blue-600 truncate" title={result.url}>{result.url}</span>
                  </div>
                  {result.wordCount && (
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                      <span className="text-sm font-medium text-gray-700 min-w-[60px]">字数：</span>
                      <Badge variant="secondary" className="text-xs w-fit">
                        {result.wordCount.toLocaleString()} 字
                      </Badge>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* 操作按钮 */}
            <Card className="shadow-lg border-0">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg">操作选项</CardTitle>
                <CardDescription>
                  选择下面的操作来处理您的文章内容
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  <Button
                    onClick={copyToClipboard}
                    className="h-12 bg-blue-600 hover:bg-blue-700 text-white"
                    size="sm"
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    复制 Markdown
                  </Button>
                  <Button
                    onClick={downloadMarkdown}
                    className="h-12 bg-green-600 hover:bg-green-700 text-white"
                    size="sm"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    下载文件
                  </Button>
                  <Button
                    onClick={handleRewrite}
                    className="h-12 bg-orange-600 hover:bg-orange-700 text-white"
                    size="sm"
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    重写文章
                  </Button>
                  <Button
                    onClick={() => window.open(result.url, '_blank')}
                    className="h-12 bg-purple-600 hover:bg-purple-700 text-white"
                    size="sm"
                  >
                    <ExternalLink className="w-4 h-4 mr-2" />
                    查看原文
                  </Button>
                </div>
                
                {/* 切换预览 */}
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <Button
                    onClick={() => setShowPreview(!showPreview)}
                    variant="outline"
                    className="w-full"
                  >
                    {showPreview ? '隐藏预览' : '显示 Markdown 预览'}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Markdown预览 */}
            {showPreview && (
              <Card className="shadow-lg border-0">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg">Markdown 预览</CardTitle>
                  <CardDescription>
                    以下是转换后的 Markdown 内容预览
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="bg-gray-50 rounded-lg border">
                    <div className="sticky top-0 bg-gray-100 px-4 py-2 border-b flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700">Markdown 源码</span>
                      <Badge variant="secondary" className="text-xs">
                        {result.markdown.length.toLocaleString()} 字符
                      </Badge>
                    </div>
                    <div className="p-4 max-h-96 overflow-auto">
                      <pre className="whitespace-pre-wrap text-sm text-gray-800 leading-relaxed">
                        {result.markdown}
                      </pre>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        </div>
      </div>
    </div>
  );
}