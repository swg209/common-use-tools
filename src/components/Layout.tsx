'use client'

import { useState, useEffect } from 'react'
import { useTheme } from '@/contexts/ThemeContext'
import Header from './Header'
import Sidebar from './Sidebar'
import { cn } from '@/lib/utils'

interface LayoutProps {
  children: React.ReactNode
  selectedCategory: string
  onCategorySelect: (category: string) => void
  onSearch: (query: string) => void
  searchQuery?: string
}

export default function Layout({ 
  children, 
  selectedCategory, 
  onCategorySelect, 
  onSearch,
  searchQuery = ''
}: LayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const { isDarkMode, toggleTheme } = useTheme()



  // 关闭侧边栏（移动端）
  const closeSidebar = () => {
    setIsSidebarOpen(false)
  }

  // 监听窗口大小变化，大屏幕时自动关闭移动端侧边栏
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsSidebarOpen(false)
      }
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return (
    <div className="min-h-screen bg-bg-primary">
      {/* 顶部导航栏 */}
        <Header
          onMenuToggle={() => setIsSidebarOpen(!isSidebarOpen)}
          onSearch={onSearch}
          isDarkMode={isDarkMode}
          onThemeToggle={toggleTheme}
          searchQuery={searchQuery}
        />

      <div className="flex">
        {/* 左侧导航栏 */}
        <Sidebar
          isOpen={isSidebarOpen}
          selectedCategory={selectedCategory}
          onCategorySelect={(categoryId) => {
            onCategorySelect(categoryId)
            // 移动端选择分类后自动关闭侧边栏
            if (window.innerWidth < 1024) {
              setIsSidebarOpen(false)
            }
          }}
          onClose={closeSidebar}
        />

        {/* 主内容区 */}
        <main className={cn(
          "flex-1 min-h-[calc(100vh-4rem)]",
          "lg:ml-56 transition-all duration-300"
        )}>
          <div className="p-3 lg:p-4">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}