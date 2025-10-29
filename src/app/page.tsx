'use client'

import { useState, useMemo } from 'react'
import { Clock, FileCode, Braces, Calendar } from 'lucide-react'
import Layout from '@/components/Layout'
import ToolCard from '@/components/ToolCard'
import { cn } from '@/lib/utils'

// 工具数据
const tools = [
  {
    id: 'cron-expression',
    name: 'Cron表达式生成器',
    description: '可视化生成和解析Cron表达式，支持秒级精度，提供常用模板和实时预览功能。',
    icon: Calendar,
    tags: ['定时任务', 'Cron', '调度'],
    category: 'time',
    featured: true,
    lastUsed: new Date('2024-01-15'),
    href: '/tools/cron-generator'
  },
  {
    id: 'yml-to-properties',
    name: 'YAML转Properties',
    description: '在YAML和Properties格式之间进行转换，支持批量处理和格式验证。',
    icon: FileCode,
    tags: ['格式转换', 'YAML', 'Properties'],
    category: 'format',
    featured: false,
    href: '/tools/yaml-to-properties'
  },
  {
    id: 'timestamp',
    name: '时间戳转换器',
    description: '时间戳与日期时间的双向转换，支持多种时间格式和时区转换。',
    icon: Clock,
    tags: ['时间戳', '日期转换', '时区'],
    category: 'time',
    featured: true,
    lastUsed: new Date('2024-01-14'),
    href: '/tools/timestamp-converter'
  },
  {
    id: 'json-formatter',
    name: 'JSON格式化工具',
    description: 'JSON数据的格式化、压缩、验证和美化，支持语法高亮和错误提示。',
    icon: Braces,
    tags: ['JSON', '格式化', '验证'],
    category: 'format',
    featured: false,
    href: '/tools/json-formatter'
  }
]

export default function Home() {
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  // 过滤工具
  const filteredTools = useMemo(() => {
    let filtered = tools

    // 按分类过滤
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(tool => tool.category === selectedCategory)
    }

    // 按搜索关键词过滤
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(tool => 
        tool.name.toLowerCase().includes(query) ||
        tool.description.toLowerCase().includes(query) ||
        tool.tags.some(tag => tag.toLowerCase().includes(query))
      )
    }

    return filtered
  }, [selectedCategory, searchQuery])

  const handleToolClick = (toolId: string) => {
    // 这里后续会导航到具体的工具页面
    console.log('打开工具:', toolId)
    alert(`即将打开工具: ${tools.find(t => t.id === toolId)?.name}`)
  }

  return (
    <Layout
      selectedCategory={selectedCategory}
      onCategorySelect={setSelectedCategory}
      onSearch={setSearchQuery}
      searchQuery={searchQuery}
    >
      <div className="space-y-6">
        {/* 页面标题 */}
        <div className="space-y-2">
          <h1 className="text-2xl lg:text-3xl font-bold text-text-primary">
            {selectedCategory === 'all' ? '全部工具' : getCategoryName(selectedCategory)}
          </h1>
          <p className="text-text-secondary">
            {searchQuery ? (
              <>找到 <span className="font-medium text-primary">{filteredTools.length}</span> 个相关工具</>
            ) : (
              <>共 <span className="font-medium text-primary">{filteredTools.length}</span> 个工具可用</>
            )}
          </p>
        </div>

        {/* 搜索结果为空 */}
        {filteredTools.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 mx-auto mb-4 bg-bg-secondary rounded-full flex items-center justify-center">
              <FileCode className="w-8 h-8 text-text-muted" />
            </div>
            <h3 className="text-lg font-medium text-text-primary mb-2">
              {searchQuery ? '未找到相关工具' : '暂无工具'}
            </h3>
            <p className="text-text-secondary">
              {searchQuery ? '尝试使用其他关键词搜索' : '敬请期待更多工具'}
            </p>
          </div>
        )}

        {/* 工具网格 */}
        {filteredTools.length > 0 && (
          <div className={cn(
            "grid gap-6",
            "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          )}>
            {filteredTools.map((tool) => (
              <ToolCard
                key={tool.id}
                tool={tool}
                onClick={handleToolClick}
              />
            ))}
          </div>
        )}

        {/* 底部信息 */}
        <div className="mt-12 pt-8 border-t border-border">
          <div className="text-center text-sm text-text-muted space-y-2">
            <p>开发工具集 - 提高开发效率的实用工具</p>
            <p>持续更新中，欢迎反馈建议</p>
          </div>
        </div>
      </div>
    </Layout>
  )
}

function getCategoryName(categoryId: string): string {
  const categoryNames: Record<string, string> = {
    'time': '时间工具',
    'format': '格式转换',
    'development': '开发工具'
  }
  return categoryNames[categoryId] || '全部工具'
}
