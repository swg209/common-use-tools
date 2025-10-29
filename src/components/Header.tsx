'use client'

import { useState, useEffect } from 'react'
import { Menu, Search, Sun, Moon, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'

interface HeaderProps {
  onMenuToggle: () => void
  onSearch: (query: string) => void
  isDarkMode: boolean
  onThemeToggle: () => void
  searchQuery?: string
}

export default function Header({ 
  onMenuToggle, 
  onSearch, 
  isDarkMode, 
  onThemeToggle,
  searchQuery = ''
}: HeaderProps) {
  const [localSearchQuery, setLocalSearchQuery] = useState(searchQuery)

  // 实时搜索处理
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value
    setLocalSearchQuery(query)
    onSearch(query)
  }

  // 当外部searchQuery变化时同步本地状态
  useEffect(() => {
    setLocalSearchQuery(searchQuery)
  }, [searchQuery])

  return (
    <header className="h-16 bg-bg-primary border-b border-border flex items-center px-4 lg:px-6 sticky top-0 z-40">
      <div className="flex items-center justify-between w-full">
        {/* 左侧：菜单按钮 + Logo */}
        <div className="flex items-center gap-4">
          {/* 移动端菜单按钮 */}
          <button
            onClick={onMenuToggle}
            className={cn(
              "lg:hidden p-2 rounded-lg transition-colors",
              "hover:bg-bg-secondary active:scale-95"
            )}
            aria-label="切换菜单"
          >
            <Menu className="w-5 h-5 text-text-primary" />
          </button>

          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">T</span>
            </div>
            <div className="hidden sm:block">
              <h1 className="text-lg font-bold text-text-primary">开发工具集</h1>
              <p className="text-xs text-text-secondary -mt-1">Developer Tools</p>
            </div>
          </div>
        </div>

        {/* 中间：搜索框 */}
        <div className="flex-1 max-w-md mx-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input
              type="text"
              placeholder="搜索工具..."
              value={localSearchQuery}
              onChange={handleSearchChange}
              className={cn(
                "w-full pl-10 pr-4 py-2 rounded-lg border border-border",
                "bg-bg-primary text-text-primary placeholder-text-muted",
                "focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary",
                "transition-all duration-200"
              )}
            />
          </div>
        </div>

        {/* 右侧：主题切换 + 设置 */}
        <div className="flex items-center gap-2">
          {/* 主题切换按钮 */}
          <button
            onClick={onThemeToggle}
            className={cn(
              "p-2 rounded-lg transition-all duration-200",
              "hover:bg-bg-secondary active:scale-95",
              "focus:outline-none focus:ring-2 focus:ring-primary/20"
            )}
            aria-label={isDarkMode ? "切换到亮色模式" : "切换到暗色模式"}
          >
            {isDarkMode ? (
              <Sun className="w-5 h-5 text-text-primary" />
            ) : (
              <Moon className="w-5 h-5 text-text-primary" />
            )}
          </button>

          {/* 设置按钮 */}
          <button
            className={cn(
              "p-2 rounded-lg transition-all duration-200",
              "hover:bg-bg-secondary active:scale-95",
              "focus:outline-none focus:ring-2 focus:ring-primary/20"
            )}
            aria-label="设置"
          >
            <Settings className="w-5 h-5 text-text-primary" />
          </button>
        </div>
      </div>
    </header>
  )
}