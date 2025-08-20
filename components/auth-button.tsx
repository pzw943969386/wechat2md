'use client'

import { useState } from 'react'
import { useSession, signIn, signOut } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { User, LogOut, Globe, Github } from 'lucide-react'

export default function AuthButton() {
  const { data: session, status } = useSession()
  const [open, setOpen] = useState(false)

  if (status === 'loading') {
    return (
      <div className="w-8 h-8 rounded-full bg-gray-200 animate-pulse" />
    )
  }

  if (session) {
    return (
      <div className="flex items-center gap-2">
        <div className="text-sm text-muted-foreground hidden sm:block">
          欢迎，{session.user?.name}
        </div>
        <div className="relative group">
          <Avatar className="w-8 h-8 cursor-pointer">
            <AvatarImage src={session.user?.image || ''} />
            <AvatarFallback>
              {session.user?.name?.charAt(0) || <User className="w-4 h-4" />}
            </AvatarFallback>
          </Avatar>
          <div className="absolute right-0 mt-2 w-48 bg-white border rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
            <div className="p-2">
              <div className="text-sm font-medium text-gray-900 mb-1">
                {session.user?.name}
              </div>
              <div className="text-xs text-gray-500 mb-3">
                {session.user?.email}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => signOut()}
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
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          登录
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center">选择登录方式</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <Button
            onClick={() => {
              setOpen(false)
              signIn('google', { callbackUrl: '/' })
            }}
            className="w-full bg-white border border-gray-300 hover:bg-gray-50 text-gray-700"
            size="lg"
          >
            <Globe className="w-5 h-5 mr-3" />
            使用 Google 登录
          </Button>
          <Button
            onClick={() => {
              setOpen(false)
              signIn('github', { callbackUrl: '/' })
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
  )
}