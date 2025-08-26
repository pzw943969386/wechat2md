import { Suspense } from 'react';
import RewritePageContent from './rewrite-page-content';

export default function RewritePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-blue-900 dark:to-indigo-900">
        <div className="relative z-10">
          <main className="p-4 pt-20">
            <div className="max-w-4xl mx-auto text-center">
              <p className="text-gray-600 dark:text-gray-400">加载中...</p>
            </div>
          </main>
        </div>
      </div>
    }>
      <RewritePageContent />
    </Suspense>
  );
}