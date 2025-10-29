'use client'

import { useState, useEffect } from 'react'
import { Copy, RotateCcw, Clock, Calendar, RefreshCw } from 'lucide-react'
import { cn, copyToClipboard, formatDate } from '@/lib/utils'

interface ConversionResult {
  timestamp: number
  date: Date
  formats: {
    iso: string
    local: string
    utc: string
    relative: string
  }
}

const presetTimestamps = [
  { label: '当前时间', value: () => Date.now() },
  { label: '今天开始', value: () => new Date().setHours(0, 0, 0, 0) },
  { label: '今天结束', value: () => new Date().setHours(23, 59, 59, 999) },
  { label: '一周前', value: () => Date.now() - 7 * 24 * 60 * 60 * 1000 },
  { label: '一个月前', value: () => Date.now() - 30 * 24 * 60 * 60 * 1000 },
  { label: 'Unix纪元', value: () => 0 },
]

const formatOptions = [
  { label: 'ISO 8601', key: 'iso' as const },
  { label: '本地时间', key: 'local' as const },
  { label: 'UTC时间', key: 'utc' as const },
  { label: '相对时间', key: 'relative' as const },
]

export default function TimestampConverterPage() {
  const [timestampInput, setTimestampInput] = useState('')
  const [dateInput, setDateInput] = useState('')
  const [currentTime, setCurrentTime] = useState(Date.now())
  const [conversionResult, setConversionResult] = useState<ConversionResult | null>(null)
  const [error, setError] = useState('')

  // 更新当前时间
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Date.now())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  // 格式化相对时间
  const formatRelativeTime = (timestamp: number): string => {
    const now = Date.now()
    const diff = now - timestamp
    const absDiff = Math.abs(diff)
    
    const minute = 60 * 1000
    const hour = 60 * minute
    const day = 24 * hour
    const week = 7 * day
    const month = 30 * day
    const year = 365 * day

    if (absDiff < minute) {
      return '刚刚'
    } else if (absDiff < hour) {
      const minutes = Math.floor(absDiff / minute)
      return diff > 0 ? `${minutes}分钟前` : `${minutes}分钟后`
    } else if (absDiff < day) {
      const hours = Math.floor(absDiff / hour)
      return diff > 0 ? `${hours}小时前` : `${hours}小时后`
    } else if (absDiff < week) {
      const days = Math.floor(absDiff / day)
      return diff > 0 ? `${days}天前` : `${days}天后`
    } else if (absDiff < month) {
      const weeks = Math.floor(absDiff / week)
      return diff > 0 ? `${weeks}周前` : `${weeks}周后`
    } else if (absDiff < year) {
      const months = Math.floor(absDiff / month)
      return diff > 0 ? `${months}个月前` : `${months}个月后`
    } else {
      const years = Math.floor(absDiff / year)
      return diff > 0 ? `${years}年前` : `${years}年后`
    }
  }

  // 转换时间戳到日期
  const convertTimestamp = (input: string) => {
    setError('')
    
    if (!input.trim()) {
      setConversionResult(null)
      return
    }

    try {
      let timestamp = parseInt(input.trim())
      
      // 处理不同长度的时间戳
      if (timestamp.toString().length === 10) {
        timestamp *= 1000 // 秒转毫秒
      } else if (timestamp.toString().length !== 13) {
        throw new Error('时间戳长度应为10位（秒）或13位（毫秒）')
      }

      const date = new Date(timestamp)
      
      if (isNaN(date.getTime())) {
        throw new Error('无效的时间戳')
      }

      const result: ConversionResult = {
        timestamp,
        date,
        formats: {
          iso: date.toISOString(),
          local: date.toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            timeZoneName: 'short'
          }),
          utc: date.toUTCString(),
          relative: formatRelativeTime(timestamp)
        }
      }

      setConversionResult(result)
    } catch (err) {
      setError((err as Error).message)
      setConversionResult(null)
    }
  }

  // 转换日期到时间戳
  const convertDate = (input: string) => {
    setError('')
    
    if (!input.trim()) {
      setConversionResult(null)
      return
    }

    try {
      const date = new Date(input.trim())
      
      if (isNaN(date.getTime())) {
        throw new Error('无效的日期格式')
      }

      const timestamp = date.getTime()

      const result: ConversionResult = {
        timestamp,
        date,
        formats: {
          iso: date.toISOString(),
          local: date.toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            timeZoneName: 'short'
          }),
          utc: date.toUTCString(),
          relative: formatRelativeTime(timestamp)
        }
      }

      setConversionResult(result)
    } catch (err) {
      setError((err as Error).message)
      setConversionResult(null)
    }
  }

  const applyPreset = (preset: { label: string; value: () => number }) => {
    const timestamp = preset.value()
    setTimestampInput(timestamp.toString())
    setDateInput('')
    convertTimestamp(timestamp.toString())
  }

  const clearAll = () => {
    setTimestampInput('')
    setDateInput('')
    setConversionResult(null)
    setError('')
  }

  const copyValue = (value: string) => {
    copyToClipboard(value)
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* 页面标题 */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              时间戳转换器
            </h1>
            <p className="text-muted-foreground">
              时间戳与日期时间的相互转换，支持多种时间格式
            </p>
          </div>

          {/* 当前时间显示 */}
          <div className="bg-card rounded-lg border p-6 mb-6">
            <div className="flex items-center gap-3 mb-4">
              <Clock className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-semibold">当前时间</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">时间戳（毫秒）</label>
                <div className="flex items-center gap-2">
                  <code className="flex-1 px-3 py-2 bg-muted rounded text-sm font-mono">
                    {currentTime}
                  </code>
                  <button
                    onClick={() => copyValue(currentTime.toString())}
                    className="p-2 hover:bg-muted rounded transition-colors"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">本地时间</label>
                <div className="flex items-center gap-2">
                  <code className="flex-1 px-3 py-2 bg-muted rounded text-sm">
                    {new Date(currentTime).toLocaleString('zh-CN')}
                  </code>
                  <button
                    onClick={() => copyValue(new Date(currentTime).toLocaleString('zh-CN'))}
                    className="p-2 hover:bg-muted rounded transition-colors"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 转换输入区域 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* 时间戳转日期 */}
            <div className="bg-card rounded-lg border p-6">
              <h3 className="text-lg font-semibold mb-4">时间戳 → 日期</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    时间戳（支持10位秒或13位毫秒）
                  </label>
                  <input
                    type="text"
                    value={timestampInput}
                    onChange={(e) => {
                      setTimestampInput(e.target.value)
                      setDateInput('')
                      convertTimestamp(e.target.value)
                    }}
                    placeholder="例如: 1640995200 或 1640995200000"
                    className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
                
                <div className="flex flex-wrap gap-2">
                  {presetTimestamps.map((preset, index) => (
                    <button
                      key={index}
                      onClick={() => applyPreset(preset)}
                      className="px-3 py-1 text-sm border border-border rounded hover:bg-muted transition-colors"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 日期转时间戳 */}
            <div className="bg-card rounded-lg border p-6">
              <h3 className="text-lg font-semibold mb-4">日期 → 时间戳</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    日期时间（支持多种格式）
                  </label>
                  <input
                    type="text"
                    value={dateInput}
                    onChange={(e) => {
                      setDateInput(e.target.value)
                      setTimestampInput('')
                      convertDate(e.target.value)
                    }}
                    placeholder="例如: 2024-01-01 12:00:00"
                    className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
                
                <div className="text-xs text-muted-foreground space-y-1">
                  <div>支持格式示例：</div>
                  <div>• 2024-01-01 12:00:00</div>
                  <div>• 2024/01/01 12:00:00</div>
                  <div>• Jan 1, 2024 12:00:00</div>
                  <div>• 2024-01-01T12:00:00Z</div>
                </div>
              </div>
            </div>
          </div>

          {/* 操作按钮 */}
          <div className="flex gap-3 mb-6">
            <button
              onClick={clearAll}
              className="flex items-center gap-2 px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              清空
            </button>
          </div>

          {/* 错误提示 */}
          {error && (
            <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mb-6">
              <p className="text-red-800 dark:text-red-200 text-sm">{error}</p>
            </div>
          )}

          {/* 转换结果 */}
          {conversionResult && (
            <div className="bg-card rounded-lg border p-6">
              <h3 className="text-lg font-semibold mb-4">转换结果</h3>
              
              <div className="space-y-4">
                {/* 时间戳结果 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">时间戳（毫秒）</label>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 px-3 py-2 bg-muted rounded text-sm font-mono">
                        {conversionResult.timestamp}
                      </code>
                      <button
                        onClick={() => copyValue(conversionResult.timestamp.toString())}
                        className="p-2 hover:bg-muted rounded transition-colors"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">时间戳（秒）</label>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 px-3 py-2 bg-muted rounded text-sm font-mono">
                        {Math.floor(conversionResult.timestamp / 1000)}
                      </code>
                      <button
                        onClick={() => copyValue(Math.floor(conversionResult.timestamp / 1000).toString())}
                        className="p-2 hover:bg-muted rounded transition-colors"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* 格式化结果 */}
                <div className="space-y-3">
                  {formatOptions.map((format) => (
                    <div key={format.key} className="space-y-2">
                      <label className="text-sm font-medium text-muted-foreground">
                        {format.label}
                      </label>
                      <div className="flex items-center gap-2">
                        <code className="flex-1 px-3 py-2 bg-muted rounded text-sm">
                          {conversionResult.formats[format.key]}
                        </code>
                        <button
                          onClick={() => copyValue(conversionResult.formats[format.key])}
                          className="p-2 hover:bg-muted rounded transition-colors"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}