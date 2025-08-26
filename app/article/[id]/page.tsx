import { notFound } from 'next/navigation'
import ArticleDetailClient from './article-detail-client'

interface ArticlePageProps {
  params: {
    id: string
  }
}

export default function ArticlePage({ params }: ArticlePageProps) {
  return <ArticleDetailClient recordId={params.id} />
}