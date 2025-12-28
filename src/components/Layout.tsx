import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { MessageSquare, Upload, History, Home as HomeIcon, LogIn, LogOut } from 'lucide-react'
import { clsx } from 'clsx'
import { useAuthStore } from '../store/useAuthStore'

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation()
  const { user, signOut } = useAuthStore()

  const navItems = [
    { path: '/', label: '首页', icon: HomeIcon },
    { path: '/upload', label: '开始分析', icon: Upload },
    { path: '/history', label: '历史记录', icon: History },
  ]

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-bold text-xl text-indigo-600">
            <MessageSquare className="w-6 h-6" />
            <span>EQ Response</span>
          </Link>
          <div className="flex items-center gap-4">
            <nav className="flex items-center gap-1">
                {navItems.map((item) => (
                <Link
                    key={item.path}
                    to={item.path}
                    className={clsx(
                    "px-3 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2",
                    location.pathname === item.path
                        ? "bg-indigo-50 text-indigo-700"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    )}
                >
                    <item.icon className="w-4 h-4" />
                    <span className="hidden sm:inline">{item.label}</span>
                </Link>
                ))}
            </nav>
            
            <div className="h-6 w-px bg-slate-200 mx-1"></div>

            {user ? (
                <div className="flex items-center gap-3">
                    <span className="text-sm text-slate-600 hidden md:block">
                        {user.email}
                    </span>
                    <button
                        onClick={() => signOut()}
                        className="p-2 text-slate-500 hover:text-red-600 transition-colors"
                        title="退出登录"
                    >
                        <LogOut className="w-5 h-5" />
                    </button>
                </div>
            ) : (
                <Link
                    to="/auth"
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition-colors"
                >
                    <LogIn className="w-4 h-4" />
                    <span>登录</span>
                </Link>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {children}
      </main>

      <footer className="bg-white border-t border-slate-200 py-6">
        <div className="max-w-5xl mx-auto px-4 text-center text-slate-500 text-sm">
          © {new Date().getFullYear()} High EQ Response System. All rights reserved.
        </div>
      </footer>
    </div>
  )
}
