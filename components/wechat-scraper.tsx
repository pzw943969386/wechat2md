'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Download, Copy, ExternalLink } from 'lucide-react';

interface ScrapeResult {
  markdown: string;
  url: string;
  timestamp: string;
}

export default function WechatScraper() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ScrapeResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleScrape = async () => {
    if (!url.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/scrape', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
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
      } catch (err) {
        console.error('复制失败:', err);
      }
    }
  };

  const downloadMarkdown = () => {
    if (result) {
      const blob = new Blob([result.markdown], { type: 'text/markdown' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `微信公众号文章-${Date.now()}.md`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
        <CardHeader className="text-center pb-2">
          {/* <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl mb-4">
            <ExternalLink className="w-6 h-6 text-white" />
          </div> */}
          {/* <CardTitle className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            文章抓取器
          </CardTitle> */}
          <CardDescription className="text-base">
            输入微信公众号文章链接，一键转换为 Markdown 格式
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex gap-3">
            <Input
              placeholder="请输入微信公众号文章链接..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleScrape()}
              disabled={loading}
              className="h-12 text-base border-0 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-500 transition-all"
            />
            <Button 
              onClick={handleScrape} 
              disabled={loading || !url.trim()}
              className="h-12 px-8 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-medium shadow-lg hover:shadow-xl transition-all"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  抓取中...
                </>
              ) : (
                '开始抓取'
              )}
            </Button>
          </div>

          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-xl">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {result && (
        <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
          <CardHeader className="pb-6">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
                  抓取结果
                </CardTitle>
                <CardDescription className="text-base mt-1">
                  成功抓取于 {new Date(result.timestamp).toLocaleString('zh-CN')}
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={copyToClipboard}
                  className="h-10 px-4 border-0 bg-gray-50 hover:bg-gray-100 shadow-sm"
                >
                  <Copy className="w-4 h-4 mr-2" />
                  复制
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={downloadMarkdown}
                  className="h-10 px-4 border-0 bg-gray-50 hover:bg-gray-100 shadow-sm"
                >
                  <Download className="w-4 h-4 mr-2" />
                  下载
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="border-0 rounded-xl p-6 bg-gray-50 max-h-96 overflow-y-auto shadow-inner">
              <pre className="whitespace-pre-wrap text-sm font-mono leading-relaxed">{result.markdown}</pre>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}