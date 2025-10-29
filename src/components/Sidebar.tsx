'use client'

import { useState } from 'react'
import { 
  Clock, 
  FileText, 
  Code, 
  Calendar,
  ChevronRight,
  Hash,
  Timer,
  FileCode,
  Braces
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface Category {
  id: string
  name: string
  icon: React.ComponentType<{ className?: string }>
  count: number
  tools: string[]
}

interface SidebarProps {
  isOpen: boolean
  selectedCategory: string
  onCategorySelect: (categoryId: string) => void
  onClose: () => void
}

const categories: Category[] = [
  {
    id: 'all',
    name: '全部工具',
    icon: Hash,
    count: 4,
    tools: ['cron-expression', 'yml-to-properties', 'timestamp', 'json-formatter']
  },
  {
    id: 'time',
    name: '时间工具',
    icon: Clock,
    count: 2,
    tools: ['cron-expression', 'timestamp']
  },
  {
    id: 'format',
    name: '格式转换',
    icon: FileCode,
    count: 2,
    tools: ['yml-to-properties', 'json-formatter']
  },
  {
    id: 'development',
    name: '开发工具',
    icon: Code,
    count: 4,
    tools: ['cron-expression', 'yml-to-properties', 'timestamp', 'json-formatter']
  }
]

export default function Sidebar({ isOpen, selectedCategory, onCategorySelect, onClose }: SidebarProps) {
  const [expandedCategories, setExpandedCategories] = useState<string[]>(['all'])

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories(prev => 
      prev.includes(categoryId) 
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    )
  }

  return (
    <>
      {/* 移动端遮罩 */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      
      {/* 侧边栏 */}
      <aside className={cn(
        "fixed left-0 top-16 h-[calc(100vh-4rem)] w-56 bg-bg-card border-r border-border z-50",
        "transform transition-transform duration-300 ease-in-out lg:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full",
        "lg:static lg:z-auto"
      )}>
        <div className="p-3 h-full overflow-y-auto">
          <nav className="space-y-2">
            {categories.map((category) => {
              const Icon = category.icon
              const isSelected = selectedCategory === category.id
              const isExpanded = expandedCategories.includes(category.id)
              
              return (
                <div key={category.id} className="space-y-1">
                  <button
                    onClick={() => {
                      onCategorySelect(category.id)
                      toggleCategory(category.id)
                    }}
                    className={cn(
                      "w-full flex items-center justify-between p-2.5 rounded-lg transition-all duration-200",
                      "hover:bg-bg-secondary group",
                      isSelected && "bg-primary text-white hover:bg-primary"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={cn(
                        "w-5 h-5 transition-colors",
                        isSelected ? "text-white" : "text-text-secondary group-hover:text-text-primary"
                      )} />
                      <span className={cn(
                        "font-medium transition-colors",
                        isSelected ? "text-white" : "text-text-primary"
                      )}>
                        {category.name}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <span className={cn(
                        "text-xs px-2 py-1 rounded-full transition-colors",
                        isSelected 
                          ? "bg-white bg-opacity-20 text-white" 
                          : "bg-bg-secondary text-text-muted group-hover:bg-bg-primary"
                      )}>
                        {category.count}
                      </span>
                      <ChevronRight className={cn(
                        "w-4 h-4 transition-transform duration-200",
                        isExpanded && "rotate-90",
                        isSelected ? "text-white" : "text-text-muted"
                      )} />
                    </div>
                  </button>
                  
                  {/* 子工具列表 */}
                  {isExpanded && category.tools.length > 0 && (
                    <div className="ml-8 space-y-1">
                      {category.tools.map((tool) => (
                        <div
                          key={tool}
                          className="flex items-center gap-2 p-2 text-sm text-text-muted hover:text-text-primary transition-colors"
                        >
                          <div className="w-1 h-1 bg-text-muted rounded-full" />
                          <span>{getToolName(tool)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </nav>
          
          {/* 底部信息 */}
          <div className="mt-8 pt-4 border-t border-border">
            <div className="text-xs text-text-muted space-y-1">
              <p>共 {categories.find(c => c.id === 'all')?.count || 0} 个工具</p>
              <p>持续更新中...</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}

function getToolName(toolId: string): string {
  const toolNames: Record<string, string> = {
    'cron-expression': 'Cron表达式生成器',
    'yml-to-properties': 'YAML转Properties',
    'timestamp': '时间戳转换器',
    'json-formatter': 'JSON格式化工具'
  }
  return toolNames[toolId] || toolId
}