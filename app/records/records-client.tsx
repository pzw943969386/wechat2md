'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { getScrapeRecords, getScrapeRecordsCount, getScrapeRecordContent, deleteScrapeRecord } from '@/lib/supabase';
import { useAuth } from '@/contexts/auth-context';
import { formatDistanceToNow } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { Trash2, ExternalLink, FileText, Search, Filter, ChevronDown, ChevronUp, Eye, Download, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

interface ScrapeRecord {
  id?: string;
  url: string;
  title?: string;
  content?: string;
  markdown_content?: string;
  author?: string;
  description?: string;
  og_image?: string;
  status: 'pending' | 'success' | 'failed';
  error_message?: string;
  created_at?: string;
  updated_at?: string;
  user_id?: string;
}

export default function RecordsClient() {
  const { user, loading } = useAuth()
  const [records, setRecords] = useState<ScrapeRecord[]>([]);
  const [recordsLoading, setRecordsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'created_at' | 'title' | 'status'>('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [pageSize] = useState(20);
  const [loadingContent, setLoadingContent] = useState<Set<string>>(new Set());

  // 数据获取函数定义在useEffect之前
  const fetchRecords = useCallback(async (userId: string) => {
    try {
      setRecordsLoading(true);
      
      const offset = (currentPage - 1) * pageSize;
      const data = await getScrapeRecords(userId, { 
        limit: pageSize, 
        offset,
        includeContent: false // 不加载markdown_content提升性能
      });
      setRecords(data || []);
      setError(null);
    } catch (err) {
      console.error('Error fetching records:', err);
      setError(err instanceof Error ? err.message : '获取记录失败');
    } finally {
      setRecordsLoading(false);
    }
  }, [currentPage, pageSize]);

  const fetchTotalCount = useCallback(async (userId: string) => {
    try {
      const count = await getScrapeRecordsCount(userId);
      setTotalRecords(count);
    } catch (err) {
      console.error('Error fetching total count:', err);
    }
  }, []);

  const loadMarkdownContent = useCallback(async (recordId: string) => {
    if (loadingContent.has(recordId)) return null;
    
    setLoadingContent(prev => new Set(prev).add(recordId));
    try {
      const content = await getScrapeRecordContent(recordId);
      setLoadingContent(prev => {
        const newSet = new Set(prev);
        newSet.delete(recordId);
        return newSet;
      });
      return content;
    } catch (err) {
      console.error('Error loading markdown content:', err);
      setLoadingContent(prev => {
        const newSet = new Set(prev);
        newSet.delete(recordId);
        return newSet;
      });
      return null;
    }
  }, [loadingContent]);

  useEffect(() => {
    if (user?.id) {
      fetchRecords(user.id);
      if (totalRecords === 0) {
        fetchTotalCount(user.id);
      }
    }
  }, [user, currentPage, fetchRecords, fetchTotalCount, totalRecords]);

  // 过滤和排序记录 - 使用useMemo优化性能
  const displayedRecords = React.useMemo(() => {
    let filtered = records;

    // 根据搜索词过滤
    if (searchTerm) {
      filtered = filtered.filter(record => 
        record.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.author?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.url?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // 根据状态过滤
    if (statusFilter !== 'all') {
      filtered = filtered.filter(record => record.status === statusFilter);
    }

    // 排序
    filtered = filtered.sort((a, b) => {
      let aValue, bValue;
      
      switch (sortBy) {
        case 'title':
          aValue = a.title || '';
          bValue = b.title || '';
          break;
        case 'status':
          aValue = a.status || '';
          bValue = b.status || '';
          break;
        case 'created_at':
        default:
          aValue = a.created_at || '';
          bValue = b.created_at || '';
          break;
      }
      
      if (sortBy === 'created_at') {
        const result = new Date(aValue).getTime() - new Date(bValue).getTime();
        return sortOrder === 'desc' ? -result : result;
      } else {
        const result = aValue.localeCompare(bValue, 'zh-CN');
        return sortOrder === 'desc' ? -result : result;
      }
    });

    return filtered;
  }, [records, searchTerm, statusFilter, sortBy, sortOrder]);

  const handleDeleteRecord = async (id: string) => {
    if (!confirm('确定要删除这条记录吗？')) {
      return;
    }

    try {
      await deleteScrapeRecord(id);
      // 从本地状态中移除已删除的记录
      setRecords(prev => prev.filter(record => record.id !== id));
      console.log('Record deleted successfully:', id);
    } catch (err) {
      console.error('Error deleting record:', err);
      alert('删除记录失败，请重试');
    }
  };

  const handleSort = (column: 'created_at' | 'title' | 'status') => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
    } else {
      setSortBy(column);
      setSortOrder('desc');
    }
  };

  const copyToClipboard = async (recordId: string) => {
    try {
      const content = await loadMarkdownContent(recordId);
      if (!content) {
        alert('获取文章内容失败');
        return;
      }
      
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

  const downloadMarkdown = async (recordId: string, title: string) => {
    try {
      const content = await loadMarkdownContent(recordId);
      if (!content) {
        alert('获取文章内容失败');
        return;
      }
      
      const blob = new Blob([content], { type: 'text/markdown' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${title || '文章'}.md`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('下载失败:', err);
      alert('下载失败，请重试');
    }
  };

  const getStatusBadgeVariant = (status: string): "default" | "secondary" | "destructive" | "outline" => {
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

  const getStatusText = (status: string) => {
    switch (status) {
      case 'success':
        return '成功';
      case 'failed':
        return '失败';
      case 'pending':
        return '进行中';
      default:
        return status;
    }
  };

  // 计算分页信息
  const totalPages = Math.ceil(totalRecords / pageSize);
  const startRecord = (currentPage - 1) * pageSize + 1;
  const endRecord = Math.min(currentPage * pageSize, totalRecords);

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // 如果还在加载认证状态，显示加载页面
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">加载中...</p>
          </div>
        </div>
      </div>
    );
  }

  // 如果没有认证，显示登录提示
  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-md mx-auto">
            <div className="text-gray-400 mb-4">
              <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">需要登录</h3>
            <p className="text-gray-600 mb-4">请先登录以查看您的抓取记录</p>
            <p className="text-sm text-gray-500 mb-6">请使用页面右上角的登录按钮</p>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                💡 提示：登录后，您可以查看和管理所有抓取的文章记录
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (recordsLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">加载中...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <p className="text-red-600">{error}</p>
            <button
              onClick={() => user && fetchRecords(user.id)}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              重试
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-6 sm:py-8">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* 页面头部 */}
          <div className="mb-8">
            
            {/* 搜索和过滤器 */}
            <div className="bg-white rounded-lg border shadow-sm p-6">
              <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
                <div className="flex flex-col sm:flex-row gap-4 flex-1">
                  {/* 搜索框 */}
                  <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      placeholder="搜索标题、作者或链接..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  
                  {/* 状态过滤器 */}
                  <div className="flex items-center gap-2">
                    <Filter className="w-4 h-4 text-gray-500" />
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="all">所有状态</option>
                      <option value="success">成功</option>
                      <option value="failed">失败</option>
                      <option value="pending">进行中</option>
                    </select>
                  </div>
                </div>
                
                {/* 统计信息 */}
                <div className="flex items-center gap-4">
                  <div className="text-sm text-gray-600">
                    {totalRecords > 0 ? `显示 ${startRecord}-${endRecord} 条，共 ${totalRecords} 条记录` : '共 0 条记录'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {displayedRecords.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <FileText className="w-16 h-16 mx-auto" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {searchTerm || statusFilter !== 'all' ? '没有找到匹配的记录' : '暂无记录'}
              </h3>
              <p className="text-gray-600 mb-4">
                {searchTerm || statusFilter !== 'all' 
                  ? '请尝试调整搜索条件或过滤器' 
                  : '开始抓取文章后，记录将显示在这里'
                }
              </p>
              <a
                href="/scrape"
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                开始抓取
              </a>
            </div>
          ) : (
            // 表格视图 - 响应式设计，避免水平滚动
            <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
              {/* 移动端卡片式表格 */}
              <div className="block lg:hidden">
                <div className="divide-y divide-gray-200">
                  {displayedRecords.map((record) => (
                    <div key={record.id} className="p-6 space-y-4">
                      {/* 文章信息 */}
                      <div className="flex items-start gap-3">
                        {record.og_image ? (
                          <img 
                            src={record.og_image} 
                            alt=""
                            className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        ) : (
                          <div className="w-16 h-16 bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg flex items-center justify-center flex-shrink-0">
                            <FileText className="w-6 h-6 text-blue-500" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <h3 
                            className="font-semibold text-gray-900 leading-tight mb-2 cursor-pointer hover:text-blue-600 transition-colors"
                            onClick={() => record.status === 'success' && window.open(`/article/${record.id}`, '_self')}
                            title={record.status === 'success' ? '点击查看全文' : ''}
                          >
                            {record.title || '未命名文章'}
                          </h3>
                          {record.description && (
                            <p 
                              className="text-sm text-gray-600 line-clamp-2 mb-2 cursor-pointer hover:text-blue-600 transition-colors"
                              onClick={() => record.status === 'success' && window.open(`/article/${record.id}`, '_self')}
                              title={record.status === 'success' ? '点击查看全文' : record.description}
                            >
                              {record.description}
                            </p>
                          )}
                          <div className="text-xs text-blue-600 truncate mb-2" title={record.url}>
                            {record.url}
                          </div>
                        </div>
                      </div>
                      
                      {/* 元信息 */}
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-gray-500 block">作者</span>
                          <span className="text-gray-900">{record.author || '-'}</span>
                        </div>
                        <div>
                          <span className="text-gray-500 block">状态</span>
                          <Badge variant={getStatusBadgeVariant(record.status)} className="mt-1">
                            {getStatusText(record.status)}
                          </Badge>
                        </div>
                      </div>
                      
                      {/* 时间 */}
                      <div className="text-sm">
                        <span className="text-gray-500 block">创建时间</span>
                        <span className="text-gray-700">
                          {record.created_at && formatDistanceToNow(new Date(record.created_at), {
                            addSuffix: true,
                            locale: zhCN
                          })}
                        </span>
                      </div>
                      
                      {/* 错误信息 */}
                      {record.error_message && (
                        <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-md p-2">
                          {record.error_message}
                        </div>
                      )}
                      
                      {/* 操作按钮 */}
                      <div className="flex flex-wrap gap-2 pt-2">
                        {record.status === 'success' && (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => window.open(`/article/${record.id}`, '_self')}
                              className="flex items-center gap-1"
                            >
                              <Eye className="w-3 h-3" />
                              查看
                            </Button>
                            <>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => copyToClipboard(record.id!)}
                                  className="flex items-center gap-1"
                                  disabled={loadingContent.has(record.id!)}
                                >
                                  <FileText className="w-3 h-3" />
                                  复制
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => downloadMarkdown(record.id!, record.title || '文章')}
                                  className="flex items-center gap-1"
                                  disabled={loadingContent.has(record.id!)}
                                >
                                  <Download className="w-3 h-3" />
                                  下载
                                </Button>
                              </>
                          </>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => window.open(record.url, '_blank')}
                          className="flex items-center gap-1"
                        >
                          <ExternalLink className="w-3 h-3" />
                          原文
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteRecord(record.id!)}
                          className="flex items-center gap-1 text-red-600 hover:text-red-700 hover:border-red-300"
                        >
                          <Trash2 className="w-3 h-3" />
                          删除
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* 桌面端表格 */}
              <div className="hidden lg:block">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th 
                        className="px-4 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                        onClick={() => handleSort('title')}
                        style={{ width: '45%' }}
                      >
                        <div className="flex items-center gap-2">
                          标题
                          {sortBy === 'title' && (
                            sortOrder === 'desc' ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />
                          )}
                        </div>
                      </th>
                      <th 
                        className="px-4 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                        style={{ width: '15%' }}
                      >
                        作者
                      </th>
                      <th 
                        className="px-4 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                        onClick={() => handleSort('status')}
                        style={{ width: '12%' }}
                      >
                        <div className="flex items-center gap-2">
                          状态
                          {sortBy === 'status' && (
                            sortOrder === 'desc' ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />
                          )}
                        </div>
                      </th>
                      <th 
                        className="px-4 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                        onClick={() => handleSort('created_at')}
                        style={{ width: '13%' }}
                      >
                        <div className="flex items-center gap-2">
                          时间
                          {sortBy === 'created_at' && (
                            sortOrder === 'desc' ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />
                          )}
                        </div>
                      </th>
                      <th 
                        className="px-4 py-4 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                        style={{ width: '15%' }}
                      >
                        操作
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {displayedRecords.map((record) => (
                      <tr key={record.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-4">
                          <div className="flex items-start gap-3">
                            {record.og_image ? (
                              <img 
                                src={record.og_image} 
                                alt=""
                                className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                }}
                              />
                            ) : (
                              <div className="w-12 h-12 bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg flex items-center justify-center flex-shrink-0">
                                <FileText className="w-5 h-5 text-blue-500" />
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <div 
                                className="font-medium text-gray-900 leading-tight mb-2 cursor-pointer hover:text-blue-600 transition-colors" 
                                style={{ lineHeight: '1.4' }}
                                onClick={() => record.status === 'success' && window.open(`/article/${record.id}`, '_self')}
                                title={record.status === 'success' ? '点击查看全文' : ''}
                              >
                                {record.title || '未命名文章'}
                              </div>
                              {record.description && (
                                <div 
                                  className="text-sm text-gray-600 line-clamp-2 leading-relaxed cursor-pointer hover:text-blue-600 transition-colors"
                                  onClick={() => record.status === 'success' && window.open(`/article/${record.id}`, '_self')}
                                  title={record.status === 'success' ? '点击查看全文' : record.description}
                                >
                                  {record.description}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 align-top">
                          <div className="text-sm text-gray-900">
                            {record.author || '-'}
                          </div>
                        </td>
                        <td className="px-4 py-4 align-top">
                          <div>
                            <Badge variant={getStatusBadgeVariant(record.status)} className="text-xs">
                              {getStatusText(record.status)}
                            </Badge>
                            {record.error_message && (
                              <div className="text-xs text-red-600 mt-2 line-clamp-3 leading-relaxed" title={record.error_message}>
                                {record.error_message}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-600 align-top">
                          <div className="leading-relaxed">
                            {record.created_at && formatDistanceToNow(new Date(record.created_at), {
                              addSuffix: true,
                              locale: zhCN
                            })}
                          </div>
                        </td>
                        <td className="px-4 py-4 align-top">
                          <div className="flex flex-col gap-1">
                            {/* 主要操作 */}
                            <div className="flex items-center gap-1">
                              {record.status === 'success' && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => window.open(`/article/${record.id}`, '_self')}
                                  title="查看文章"
                                  className="p-1.5 h-8 w-8"
                                >
                                  <Eye className="w-4 h-4" />
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => window.open(record.url, '_blank')}
                                title="查看原文"
                                className="p-1.5 h-8 w-8"
                              >
                                <ExternalLink className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteRecord(record.id!)}
                                className="text-red-600 hover:text-red-700 hover:bg-red-50 p-1.5 h-8 w-8"
                                title="删除记录"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                            {/* 次要操作 */}
                            {record.status === 'success' && (
                              <div className="flex items-center gap-1 pt-1">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => copyToClipboard(record.id!)}
                                  title="复制Markdown"
                                  className="p-1.5 h-8 w-8"
                                  disabled={loadingContent.has(record.id!)}
                                >
                                  <FileText className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => downloadMarkdown(record.id!, record.title || '文章')}
                                  title="下载文件"
                                  className="p-1.5 h-8 w-8"
                                  disabled={loadingContent.has(record.id!)}
                                >
                                  <Download className="w-4 h-4" />
                                </Button>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 分页控件 */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-8 bg-white rounded-lg border shadow-sm p-4">
              <div className="text-sm text-gray-600">
                显示第 {currentPage} 页，共 {totalPages} 页
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage <= 1 || recordsLoading}
                  className="flex items-center gap-1"
                >
                  <ChevronLeft className="w-4 h-4" />
                  上一页
                </Button>
                
                {/* 页码按钮 */}
                <div className="flex items-center gap-1">
                  {[...Array(Math.min(5, totalPages))].map((_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                    
                    return (
                      <Button
                        key={pageNum}
                        variant={pageNum === currentPage ? "default" : "outline"}
                        size="sm"
                        onClick={() => goToPage(pageNum)}
                        disabled={recordsLoading}
                        className="w-8 h-8 p-0"
                      >
                        {pageNum}
                      </Button>
                    );
                  })}
                </div>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage >= totalPages || recordsLoading}
                  className="flex items-center gap-1"
                >
                  下一页
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}