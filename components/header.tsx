'use client'

import { ReactNode, useState, useEffect, useRef } from 'react'
import { Menu, X, FileText, Zap, BarChart3, Globe, PenTool, BookOpen } from 'lucide-react'
import AuthButton from './auth-button'

interface HeaderProps {
  children?: ReactNode
}

interface NavItemProps {
  href: string;
  icon: ReactNode;
  label: string;
}

interface MobileNavItemProps extends NavItemProps {
  onClick: () => void;
}

// 桌面端导航项组件
function NavItem({ href, icon, label }: NavItemProps) {
  return (
    <a
      href={href}
      className="group relative flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-all duration-200 rounded-xl hover:bg-gray-100/80 dark:hover:bg-gray-800/80"
    >
      <span className="group-hover:scale-110 transition-transform duration-200">
        {icon}
      </span>
      {label}
      <div className="absolute inset-0 rounded-xl border border-transparent group-hover:border-blue-200/50 dark:group-hover:border-blue-800/50 transition-all duration-200" />
    </a>
  );
}

// 移动端导航项组件
function MobileNavItem({ href, icon, label, onClick }: MobileNavItemProps) {
  return (
    <a
      href={href}
      onClick={onClick}
      className="group flex items-center gap-3 px-4 py-3.5 text-base font-medium text-gray-800 dark:text-gray-200 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-100/80 dark:hover:bg-gray-800/80 rounded-xl transition-all duration-200 border border-transparent hover:border-gray-200/50 dark:hover:border-gray-700/50"
    >
      <span className="group-hover:scale-110 transition-transform duration-200">
        {icon}
      </span>
      {label}
    </a>
  );
}

export default function Header({ children }: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const headerRef = useRef<HTMLElement>(null)

  // 点击外部关闭菜单和ESC键关闭
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false)
      }
    }

    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false)
      }
    }

    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      document.addEventListener('keydown', handleEscapeKey)
      return () => {
        document.removeEventListener('mousedown', handleClickOutside)
        document.removeEventListener('keydown', handleEscapeKey)
      }
    }
  }, [isMenuOpen])

  return (
    <header ref={headerRef} className="sticky top-0 z-50 w-full bg-white/90 dark:bg-gray-900/90 backdrop-blur-lg border-b border-gray-200/30 dark:border-gray-700/30 shadow-sm">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* 固定高度的header主区域 */}
        <div className="h-16 flex items-center justify-between">
          {/* Logo和汉堡菜单 */}
          <div className="flex items-center gap-4">
            {/* 移动端汉堡菜单 */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="lg:hidden p-2.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800/80 transition-all duration-200 border border-transparent hover:border-gray-200 dark:hover:border-gray-700"
              aria-label="Toggle navigation menu"
            >
              {isMenuOpen ? (
                <X className="w-5 h-5 text-gray-600 dark:text-gray-300" />
              ) : (
                <Menu className="w-5 h-5 text-gray-600 dark:text-gray-300" />
              )}
            </button>
            
            <a href="/" className="flex items-center gap-3 hover:opacity-90 transition-all duration-200 group">
              <div className="relative w-10 h-10 bg-gradient-to-br from-blue-500 via-purple-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-200 group-hover:scale-105">
                <FileText className="w-5 h-5 text-white" />
                <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-purple-500 rounded-xl opacity-0 group-hover:opacity-20 transition-opacity duration-200" />
              </div>
              <div className="hidden sm:block">
                <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
                  WeChat2MD
                </h1>
                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">智能转换工具</p>
              </div>
            </a>
          </div>
          
          {/* 桌面端导航 */}
          <nav className="hidden lg:flex items-center gap-2">
            <NavItem href="/" icon={<FileText className="w-4 h-4" />} label="首页" />
            <NavItem href="/scrape" icon={<Globe className="w-4 h-4" />} label="在线抓取" />
            <NavItem href="/batch-scrape" icon={<Zap className="w-4 h-4" />} label="批量抓取" />
            <NavItem href="/ai-writing" icon={<PenTool className="w-4 h-4" />} label="AI写作" />
            <NavItem href="/prompts" icon={<BookOpen className="w-4 h-4" />} label="提示词" />
            <NavItem href="/records" icon={<BarChart3 className="w-4 h-4" />} label="记录" />
          </nav>
          
          <div className="flex items-center gap-4">
            {children}
            <AuthButton />
          </div>
        </div>
        
        {/* 移动端下拉菜单 - 绝对定位，不影响主布局 */}
        {isMenuOpen && (
          <div className="lg:hidden absolute top-16 left-0 right-0 bg-white/95 dark:bg-gray-900/95 backdrop-blur-lg border-b border-gray-200/30 dark:border-gray-700/30 shadow-xl">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
              <div className="space-y-1">
                <MobileNavItem 
                  href="/" 
                  icon={<FileText className="w-5 h-5" />}
                  label="首页"
                  onClick={() => setIsMenuOpen(false)}
                />
                <MobileNavItem 
                  href="/scrape" 
                  icon={<Globe className="w-5 h-5" />}
                  label="在线抓取"
                  onClick={() => setIsMenuOpen(false)}
                />
                <MobileNavItem 
                  href="/batch-scrape" 
                  icon={<Zap className="w-5 h-5" />}
                  label="批量抓取"
                  onClick={() => setIsMenuOpen(false)}
                />
                <MobileNavItem 
                  href="/ai-writing" 
                  icon={<PenTool className="w-5 h-5" />}
                  label="AI写作"
                  onClick={() => setIsMenuOpen(false)}
                />
                <MobileNavItem 
                  href="/prompts" 
                  icon={<BookOpen className="w-5 h-5" />}
                  label="提示词"
                  onClick={() => setIsMenuOpen(false)}
                />
                <MobileNavItem 
                  href="/records" 
                  icon={<BarChart3 className="w-5 h-5" />}
                  label="记录"
                  onClick={() => setIsMenuOpen(false)}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}