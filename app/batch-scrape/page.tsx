'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Download, Copy, ExternalLink, CheckCircle, XCircle, Clock, FileText, Link, Trash2 } from 'lucide-react';

interface BatchResult {
  url: string;
  status: 'success' | 'failed' | 'pending';
  title?: string;
  error?: string;
  record?: any;
}

interface BatchScrapeStatus {
  [url: string]: BatchResult;
}

export default function BatchScrapePage() {
  const [urls, setUrls] = useState('');
  const [status, setStatus] = useState<'idle' | 'processing' | 'completed' | 'error'>('idle');
  const [results, setResults] = useState<BatchScrapeStatus>({});
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [showResults, setShowResults] = useState(false);

  const handleBatchScrape = async () => {
    if (!urls.trim()) {
      setError('请输入至少一个URL');
      return;
    }

    // 解析URLs
    const urlList = urls
      .split('\n')
      .map(url => url.trim())
      .filter(url => url.length > 0);

    if (urlList.length === 0) {
      setError('请输入有效的URL');
      return;
    }

    // 验证URL格式
    const validUrls = urlList.filter(url => {
      try {
        new URL(url);
        return true;
      } catch {
        return false;
      }
    });

    if (validUrls.length === 0) {
      setError('没有有效的URL格式');
      return;
    }

    if (validUrls.length !== urlList.length) {
      setError(`发现 ${urlList.length - validUrls.length} 个无效URL，将继续处理 ${validUrls.length} 个有效URL`);
    }

    setStatus('processing');
    setError(null);
    setProgress({ current: 0, total: validUrls.length });

    // 初始化结果状态
    const initialResults: BatchScrapeStatus = {};
    validUrls.forEach(url => {
      initialResults[url] = {
        url,
        status: 'pending',
        title: '等待处理...'
      };
    });
    setResults(initialResults);

    try {
      // 获取用户认证信息
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        throw new Error('请先登录');
      }

      // 获取session token
      const { data: { session } } = await supabase.auth.getSession();

      // 开始批量处理
      const response = await fetch('/api/scrape-batch', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token || ''}`,
        },
        body: JSON.stringify({ urls: validUrls }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || '批量抓取失败');
      }

      // 更新结果
      const updatedResults: BatchScrapeStatus = {};
      data.results.forEach((result: BatchResult) => {
        updatedResults[result.url] = result;
      });
      setResults(updatedResults);
      setShowResults(true);
      setStatus('completed');

    } catch (err) {
      setError(err instanceof Error ? err.message : '发生错误');
      setStatus('error');
    }
  };

  const copyToClipboard = async (content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      // 创建简单的toast提示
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
  };

  const downloadMarkdown = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'failed':
        return <XCircle className="w-5 h-5 text-red-600" />;
      case 'pending':
        return <Clock className="w-5 h-5 text-yellow-600 animate-spin" />;
      default:
        return <Clock className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'border-green-200 bg-green-50';
      case 'failed':
        return 'border-red-200 bg-red-50';
      case 'pending':
        return 'border-yellow-200 bg-yellow-50';
      default:
        return 'border-gray-200 bg-gray-50';
    }
  };

  const clearResults = () => {
    setResults({});
    setShowResults(false);
    setStatus('idle');
    setError(null);
    setProgress({ current: 0, total: 0 });
  };

  const clearUrls = () => {
    setUrls('');
  };

  const getBadgeVariant = (status: string): "default" | "secondary" | "destructive" | "outline" => {
    switch (status) {
      case 'success':
        return 'default';
      case 'failed':
        return 'destructive';
      case 'pending':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  const resultEntries = Object.values(results);
  const successCount = resultEntries.filter(r => r.status === 'success').length;
  const failedCount = resultEntries.filter(r => r.status === 'failed').length;
  const pendingCount = resultEntries.filter(r => r.status === 'pending').length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-6 sm:py-8">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl mb-4">
              <FileText className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent mb-3">
              批量文章抓取
            </h1>
            <p className="text-gray-600 text-base sm:text-lg max-w-2xl mx-auto">
              智能批量抓取微信公众号文章，一键转换为Markdown格式，提升内容处理效率
            </p>
          </div>

          {/* 输入区域 */}
          <Card className="mb-8 shadow-lg border-0">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Link className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <CardTitle className="text-xl">输入文章链接</CardTitle>
                  <CardDescription className="text-base">
                    每行输入一个微信公众号文章链接，系统将自动批量抓取并转换为Markdown
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="relative">
                  <Textarea
                    placeholder={`https://mp.weixin.qq.com/s/xxxxx
https://mp.weixin.qq.com/s/yyyyy
https://mp.weixin.qq.com/s/zzzzz

支持一次性输入多个链接...`}
                    value={urls}
                    onChange={(e) => setUrls(e.target.value)}
                    rows={6}
                    className="resize-none text-sm leading-relaxed focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    disabled={status === 'processing'}
                  />
                  {urls && (
                    <Button
                      onClick={clearUrls}
                      variant="ghost"
                      size="sm"
                      className="absolute top-2 right-2 h-8 w-8 p-0 hover:bg-gray-100"
                      disabled={status === 'processing'}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <span className="flex items-center gap-1">
                      <FileText className="w-4 h-4" />
                      已输入 {urls.split('\n').filter(u => u.trim()).length} 个链接
                    </span>
                    {urls && (
                      <span className="text-green-600">
                        约 {Math.ceil(urls.length / 100)} 字符
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    {showResults && (
                      <Button 
                        onClick={clearResults}
                        variant="outline"
                        size="sm"
                        disabled={status === 'processing'}
                      >
                        清空结果
                      </Button>
                    )}
                    <Button 
                      onClick={handleBatchScrape} 
                      disabled={status === 'processing' || !urls.trim()}
                      className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium"
                      size="sm"
                    >
                      {status === 'processing' ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          批量抓取中...
                        </>
                      ) : (
                        <>
                          <FileText className="w-4 h-4 mr-2" />
                          开始批量抓取
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 错误提示 */}
          {error && (
            <Card className="mb-6 border-red-200 bg-red-50 shadow-md">
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-red-800 mb-1">错误提示</p>
                    <p className="text-sm text-red-700 leading-relaxed">{error}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* 进度显示 */}
          {status === 'processing' && (
            <Card className="mb-6 border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 shadow-md">
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
                      <div>
                        <p className="text-sm font-medium text-blue-900">
                          正在处理 {resultEntries.length} 个链接...
                        </p>
                        <p className="text-xs text-blue-700">
                          请耐心等待，不要关闭浏览器
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-semibold text-blue-900">
                        {Math.round((successCount + failedCount) / resultEntries.length * 100)}%
                      </div>
                      <div className="text-xs text-blue-600">
                        {successCount + failedCount}/{resultEntries.length}
                      </div>
                    </div>
                  </div>
                  
                  {/* 进度条 */}
                  <div className="w-full bg-white rounded-full h-2.5 shadow-inner">
                    <div 
                      className="bg-gradient-to-r from-blue-500 to-purple-500 h-2.5 rounded-full transition-all duration-300 ease-out"
                      style={{ width: `${(successCount + failedCount) / resultEntries.length * 100}%` }}
                    ></div>
                  </div>
                  
                  {/* 状态统计 */}
                  <div className="flex justify-center gap-6 text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      <span className="text-green-700 font-medium">{successCount} 成功</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                      <span className="text-red-700 font-medium">{failedCount} 失败</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-yellow-500 rounded-full animate-pulse"></div>
                      <span className="text-yellow-700 font-medium">{pendingCount} 待处理</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* 结果展示 */}
          {showResults && resultEntries.length > 0 && (
            <div className="space-y-6">
              {/* 统计概览 */}
              <Card className="border-0 shadow-lg bg-gradient-to-r from-gray-50 to-gray-100">
                <CardContent className="pt-6">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-gray-900">{resultEntries.length}</div>
                      <div className="text-sm text-gray-600">总数</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">{successCount}</div>
                      <div className="text-sm text-gray-600">成功</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-red-600">{failedCount}</div>
                      <div className="text-sm text-gray-600">失败</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">
                        {resultEntries.length > 0 ? Math.round(successCount / resultEntries.length * 100) : 0}%
                      </div>
                      <div className="text-sm text-gray-600">成功率</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* 结果列表 */}
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <h3 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    抓取结果
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      onClick={() => {
                        const allMarkdown = resultEntries
                          .filter(r => r.status === 'success' && r.record?.markdown_content)
                          .map((r, i) => `# 文章 ${i + 1}: ${r.title || '未命名'}

原文链接：${r.url}

---

${r.record.markdown_content}`)
                          .join('\n\n\n');
                        if (allMarkdown) {
                          downloadMarkdown(allMarkdown, `批量抓取结果-${new Date().toLocaleDateString()}.md`);
                        }
                      }}
                      variant="outline"
                      size="sm"
                      disabled={successCount === 0}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      批量下载 ({successCount})
                    </Button>
                    <Button
                      onClick={clearResults}
                      variant="outline"
                      size="sm"
                      className="text-gray-600"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      清空结果
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {resultEntries.map((result, index) => (
                    <Card 
                      key={`${result.url}-${index}`}
                      className={`transition-all duration-300 hover:shadow-md ${getStatusColor(result.status)} border-l-4 ${
                        result.status === 'success' ? 'border-l-green-500' :
                        result.status === 'failed' ? 'border-l-red-500' :
                        'border-l-yellow-500'
                      }`}
                    >
                      <CardContent className="p-4">
                        <div className="space-y-3">
                          {/* 头部信息 */}
                          <div className="flex items-start gap-3">
                            <div className="flex-shrink-0 mt-1">
                              {getStatusIcon(result.status)}
                            </div>
                            <div className="flex-1 min-w-0 space-y-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <Badge variant={getBadgeVariant(result.status)} className="text-xs">
                                  {result.status === 'success' ? '成功' : 
                                   result.status === 'failed' ? '失败' : '处理中'}
                                </Badge>
                                <span className="text-xs text-gray-500 font-medium">
                                  #{index + 1}
                                </span>
                              </div>
                              <h4 className="font-medium text-gray-900 leading-tight line-clamp-2">
                                {result.title || '未命名文章'}
                              </h4>
                              <p className="text-xs text-gray-600 truncate" title={result.url}>
                                {result.url}
                              </p>
                            </div>
                          </div>

                          {/* 错误信息 */}
                          {result.error && (
                            <div className="bg-red-50 border border-red-200 rounded-md p-2">
                              <p className="text-xs text-red-700 leading-relaxed">{result.error}</p>
                            </div>
                          )}

                          {/* 操作按钮 */}
                          {result.status === 'success' && result.record?.markdown_content && (
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                              <Button
                                onClick={() => copyToClipboard(result.record.markdown_content)}
                                variant="outline"
                                size="sm"
                                className="text-xs h-8"
                              >
                                <Copy className="w-3 h-3 mr-1" />
                                复制
                              </Button>
                              <Button
                                onClick={() => downloadMarkdown(
                                  result.record.markdown_content, 
                                  `${result.title || 'article'}-${result.record.id}.md`
                                )}
                                variant="outline"
                                size="sm"
                                className="text-xs h-8"
                              >
                                <Download className="w-3 h-3 mr-1" />
                                下载
                              </Button>
                              <Button
                                onClick={() => window.open(result.url, '_blank')}
                                variant="outline"
                                size="sm"
                                className="text-xs h-8"
                              >
                                <ExternalLink className="w-3 h-3 mr-1" />
                                原文
                              </Button>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 使用说明 */}
          <Card className="mt-8 border-0 shadow-md">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <div className="p-1.5 bg-blue-100 rounded-lg">
                  <FileText className="w-4 h-4 text-blue-600" />
                </div>
                使用说明
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900 mb-3">操作步骤</h4>
                  <div className="space-y-3 text-sm text-gray-600">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-medium">1</div>
                      <span>在文本框中每行输入一个微信公众号文章链接</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-medium">2</div>
                      <span>系统会自动验证链接格式，过滤无效链接</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-medium">3</div>
                      <span>点击"开始批量抓取"后，实时查看处理进度</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-medium">4</div>
                      <span>处理完成后，可批量下载或单独处理每篇文章</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900 mb-3">功能特色</h4>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>支持批量处理，提升工作效率</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>实时进度显示和状态反馈</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>自动保存成功和失败记录</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>一键复制、下载和查看原文</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>响应式设计，移动端友好</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}