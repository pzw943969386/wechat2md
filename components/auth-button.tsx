'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/auth-context'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { User, LogOut, Globe, Github } from 'lucide-react'

export default function AuthButton() {
  const { user, loading, signOut } = useAuth()
  const [open, setOpen] = useState(false)

  // 为所有状态提供固定的宽度，避免布局偏移
  const containerWidth = "w-56"

  if (loading) {
    return (
      <div className={`${containerWidth} flex justify-center`}>
        <div className="w-8 h-8 rounded-full bg-gray-200 animate-pulse" />
      </div>
    )
  }

  if (user) {
    const displayName = user.user_metadata?.name || user.email
    const truncatedName = displayName && displayName.length > 8 ? displayName.substring(0, 8) + '...' : displayName
    
    return (
      <div className={`${containerWidth} flex items-center gap-2`}>
        <div className="text-sm text-muted-foreground hidden sm:block truncate flex-shrink-0">
          欢迎，{truncatedName}
        </div>
        <div className="relative group flex-shrink-0">
          <Avatar className="w-8 h-8 cursor-pointer">
            <AvatarImage src={user.user_metadata?.avatar_url || ''} />
            <AvatarFallback>
              {user.user_metadata?.name?.charAt(0) || <User className="w-4 h-4" />}
            </AvatarFallback>
          </Avatar>
          <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 border rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
            <div className="p-2">
              <div className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
                {user.user_metadata?.name || user.email}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                {user.email}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={signOut}
                className="w-full justify-start"
              >
                <LogOut className="w-4 h-4 mr-2" />
                退出登录
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={containerWidth}>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" className="w-full">
            登录
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center">选择登录方式</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <Button
              onClick={async () => {
                setOpen(false)
                await supabase.auth.signInWithOAuth({
                  provider: 'google',
                  options: {
                    redirectTo: window.location.origin,
                  },
                })
              }}
              className="w-full bg-white border border-gray-300 hover:bg-gray-50 text-gray-700"
              size="lg"
            >
              <Globe className="w-5 h-5 mr-3" />
              使用 Google 登录
            </Button>
            <Button
              onClick={async () => {
                setOpen(false)
                await supabase.auth.signInWithOAuth({
                  provider: 'github',
                  options: {
                    redirectTo: window.location.origin,
                  },
                })
              }}
              className="w-full bg-gray-900 hover:bg-gray-800 text-white"
              size="lg"
            >
              <Github className="w-5 h-5 mr-3" />
              使用 GitHub 登录
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}