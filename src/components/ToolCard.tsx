'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ExternalLink, Star, Clock, Tag } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Tool {
  id: string
  name: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  tags: string[]
  category: string
  featured?: boolean
  lastUsed?: Date
}

interface ToolCardProps {
  tool: Tool & {
    href?: string
  }
  onClick: (toolId: string) => void
}

export default function ToolCard({ tool, onClick }: ToolCardProps) {
  const [isHovered, setIsHovered] = useState(false)

  const handleClick = () => {
    onClick(tool.id)
  }

  const Icon = tool.icon

  const cardContent = (
    <div
      className={cn(
        "group relative bg-bg-card border border-border rounded-xl p-6",
        "transition-all duration-300 ease-out cursor-pointer",
        "hover:shadow-lg hover:-translate-y-1 hover:border-primary/20",
        "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2",
        isHovered && "shadow-lg -translate-y-1 border-primary/20"
      )}
      onClick={tool.href ? undefined : handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      tabIndex={0}
      role="button"
      aria-label={`使用 ${tool.name}`}
    >
      {/* 特色标识 */}
      {tool.featured && (
        <div className="absolute -top-2 -right-2 bg-gradient-to-r from-primary to-secondary text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
          <Star className="w-3 h-3" />
          <span>推荐</span>
        </div>
      )}

      {/* 工具图标 */}
      <div className={cn(
        "w-12 h-12 rounded-lg flex items-center justify-center mb-4 transition-all duration-300",
        "bg-gradient-to-br from-primary/10 to-secondary/10",
        "group-hover:from-primary/20 group-hover:to-secondary/20",
        "group-hover:scale-110"
      )}>
        <Icon className={cn(
          "w-6 h-6 transition-colors duration-300",
          "text-primary group-hover:text-secondary"
        )} />
      </div>

      {/* 工具信息 */}
      <div className="space-y-3">
        <div>
          <h3 className={cn(
            "text-lg font-semibold text-text-primary mb-2 transition-colors",
            "group-hover:text-primary"
          )}>
            {tool.name}
          </h3>
          <p className="text-sm text-text-secondary leading-relaxed line-clamp-2">
            {tool.description}
          </p>
        </div>

        {/* 标签 */}
        {tool.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {tool.tags.slice(0, 3).map((tag, index) => (
              <span
                key={index}
                className={cn(
                  "inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs",
                  "bg-bg-secondary text-text-muted transition-colors",
                  "group-hover:bg-primary/10 group-hover:text-primary"
                )}
              >
                <Tag className="w-3 h-3" />
                {tag}
              </span>
            ))}
            {tool.tags.length > 3 && (
              <span className="text-xs text-text-muted">
                +{tool.tags.length - 3}
              </span>
            )}
          </div>
        )}

        {/* 底部信息 */}
        <div className="flex items-center justify-between pt-2 border-t border-border/50">
          {tool.lastUsed ? (
            <div className="flex items-center gap-1 text-xs text-text-muted">
              <Clock className="w-3 h-3" />
              <span>最近使用</span>
            </div>
          ) : (
            <div className="text-xs text-text-muted">
              {tool.category}
            </div>
          )}
          
          <div className={cn(
            "flex items-center gap-1 text-xs transition-all duration-300",
            "text-text-muted group-hover:text-primary",
            "transform group-hover:translate-x-1"
          )}>
            <span>使用工具</span>
            <ExternalLink className="w-3 h-3" />
          </div>
        </div>
      </div>

      {/* 悬停效果背景 */}
      <div className={cn(
        "absolute inset-0 rounded-xl bg-gradient-to-br from-primary/5 to-secondary/5",
        "opacity-0 transition-opacity duration-300",
        "group-hover:opacity-100"
      )} />
    </div>
  )

  if (tool.href) {
    return (
      <Link href={tool.href} className="block">
        {cardContent}
      </Link>
    )
  }

  return cardContent
}