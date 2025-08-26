'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Loader2, FileText, Brain, Edit } from 'lucide-react';

interface ArticleData {
  markdown: string;
  url: string;
  timestamp: string;
  title?: string;
}

interface OutlineData {
  title: string;
  sections: Array<{
    heading: string;
    points: string[];
  }>;
}

interface RewriteData {
  title: string;
  content: string;
  summary: string;
}

export default function RewritePageContent() {
  const searchParams = useSearchParams();
  const dataId = searchParams.get('id');
  const [article, setArticle] = useState<ArticleData | null>(null);
  const [outline, setOutline] = useState<OutlineData | null>(null);
  const [rewrite, setRewrite] = useState<RewriteData | null>(null);
  const [outlineLoading, setOutlineLoading] = useState(false);
  const [rewriteLoading, setRewriteLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'outline' | 'rewrite'>('outline');

  useEffect(() => {
    if (dataId) {
      try {
        const storedData = sessionStorage.getItem(dataId);
        if (storedData) {
          const parsed = JSON.parse(storedData);
          setArticle(parsed);
          generateOutline(parsed);
          // 清理存储的数据
          sessionStorage.removeItem(dataId);
        } else {
          setError('找不到文章数据');
        }
      } catch (err) {
        setError('解析文章数据失败');
      }
    } else {
      setError('缺少文章数据');
    }
  }, [dataId]);

  const generateOutline = async (article: ArticleData) => {
    setOutlineLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/generate-outline', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          content: article.markdown,
          url: article.url 
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || '生成大纲失败');
      }

      setOutline(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '生成大纲时发生错误');
    } finally {
      setOutlineLoading(false);
    }
  };

  const generateRewrite = async (article: ArticleData) => {
    setRewriteLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/generate-rewrite', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          content: article.markdown,
          url: article.url 
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || '重写文章失败');
      }

      setRewrite(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '重写文章时发生错误');
    } finally {
      setRewriteLoading(false);
    }
  };

  const handleBack = () => {
    window.history.back();
  };

  if (!article) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-blue-900 dark:to-indigo-900">
        <div className="relative z-10">
          <main className="p-4 pt-20">
            <div className="max-w-4xl mx-auto text-center">
              <p className="text-gray-600 dark:text-gray-400">加载中...</p>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-blue-900 dark:to-indigo-900">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiM5QzkyQUMiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTYgMzR2LTRING40djRIMHYyaDR2NGgydi00aDR2LTJINnptMC0zMFYwSDR2NEgwdjJoNHY0aDJWNmg0VjRoLTR6TTM2IDRWMGgtMnY0aC00djJoNHY0aDJWNmg0VjRoLTR6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-20" />
      <div className="relative z-10">
        <main className="p-4 pt-20">
          <div className="max-w-7xl mx-auto">
            <div className="mb-6">
              <Button
                onClick={handleBack}
                variant="outline"
                className="mb-4"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                返回
              </Button>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent mb-2">
                文章重写助手
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                左侧显示原文内容，右侧显示AI生成的大纲
              </p>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* 左侧：文章内容 */}
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="w-5 h-5" />
                      原文内容
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="prose prose-sm dark:prose-invert max-w-none">
                      <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg max-h-96 overflow-auto">
                        <pre className="whitespace-pre-wrap text-sm">
                          {article.markdown}
                        </pre>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* 右侧：AI功能 */}
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Brain className="w-5 h-5" />
                      AI 助手
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {/* 标签页切换 */}
                    <div className="flex space-x-2 mb-4">
                      <Button
                        variant={activeTab === 'outline' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setActiveTab('outline')}
                        className="flex-1"
                      >
                        生成大纲
                      </Button>
                      <Button
                        variant={activeTab === 'rewrite' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setActiveTab('rewrite')}
                        className="flex-1"
                      >
                        重写文章
                      </Button>
                    </div>

                    {/* 生成按钮 */}
                    <div className="mb-4">
                      {activeTab === 'outline' ? (
                        <Button
                          onClick={() => article && generateOutline(article)}
                          disabled={outlineLoading || !article}
                          className="w-full"
                        >
                          {outlineLoading ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              生成中...
                            </>
                          ) : (
                            <>
                              <Brain className="w-4 h-4 mr-2" />
                              生成文章大纲
                            </>
                          )}
                        </Button>
                      ) : (
                        <Button
                          onClick={() => article && generateRewrite(article)}
                          disabled={rewriteLoading || !article}
                          className="w-full"
                        >
                          {rewriteLoading ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              重写中...
                            </>
                          ) : (
                            <>
                              <Edit className="w-4 h-4 mr-2" />
                              AI 重写文章
                            </>
                          )}
                        </Button>
                      )}
                    </div>

                    {/* 结果显示区域 */}
                    <div className="min-h-64">
                      {activeTab === 'outline' ? (
                        outlineLoading ? (
                          <div className="flex items-center justify-center h-32">
                            <div className="text-center">
                              <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-blue-600" />
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                AI 正在分析文章并生成大纲...
                              </p>
                            </div>
                          </div>
                        ) : outline ? (
                          <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                              {outline.title}
                            </h3>
                            {outline.sections.map((section, index) => (
                              <div key={index} className="border-l-4 border-blue-500 pl-4">
                                <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                                  {section.heading}
                                </h4>
                                <ul className="space-y-1">
                                  {section.points.map((point, pointIndex) => (
                                    <li key={pointIndex} className="text-sm text-gray-600 dark:text-gray-400 flex items-start gap-2">
                                      <span className="w-1 h-1 bg-gray-400 rounded-full mt-2 flex-shrink-0"></span>
                                      {point}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center text-gray-500 dark:text-gray-400 h-32 flex items-center justify-center">
                            <div className="space-y-2">
                              <Brain className="w-8 h-8 mx-auto text-gray-400" />
                              <p className="text-sm">点击"生成文章大纲"开始分析</p>
                            </div>
                          </div>
                        )
                      ) : (
                        rewriteLoading ? (
                          <div className="flex items-center justify-center h-32">
                            <div className="text-center">
                              <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-blue-600" />
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                AI 正在重写文章...
                              </p>
                            </div>
                          </div>
                        ) : rewrite ? (
                          <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                              {rewrite.title}
                            </h3>
                            <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg">
                              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                                {rewrite.summary}
                              </p>
                              <div className="prose prose-sm dark:prose-invert max-w-none">
                                <div className="whitespace-pre-wrap text-sm">
                                  {rewrite.content}
                                </div>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="text-center text-gray-500 dark:text-gray-400 h-32 flex items-center justify-center">
                            <div className="space-y-2">
                              <Edit className="w-8 h-8 mx-auto text-gray-400" />
                              <p className="text-sm">点击"AI 重写文章"开始重写</p>
                            </div>
                          </div>
                        )
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}