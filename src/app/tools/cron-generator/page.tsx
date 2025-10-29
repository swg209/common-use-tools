'use client'

import { useState } from 'react'
import { Copy, RotateCcw, Info } from 'lucide-react'
import { cn, copyToClipboard } from '@/lib/utils'

interface CronField {
  value: string
  type: 'minute' | 'hour' | 'day' | 'month' | 'weekday'
}

const presetOptions = [
  { label: '每分钟', value: '* * * * *', description: '每分钟执行一次' },
  { label: '每小时', value: '0 * * * *', description: '每小时的第0分钟执行' },
  { label: '每天午夜', value: '0 0 * * *', description: '每天凌晨0点执行' },
  { label: '每天上午9点', value: '0 9 * * *', description: '每天上午9点执行' },
  { label: '每周一上午9点', value: '0 9 * * 1', description: '每周一上午9点执行' },
  { label: '每月1号上午9点', value: '0 9 1 * *', description: '每月1号上午9点执行' },
]

const fieldDescriptions = {
  minute: { label: '分钟', range: '0-59', examples: ['*', '0', '15', '0,30', '*/5'] },
  hour: { label: '小时', range: '0-23', examples: ['*', '0', '12', '9,17', '*/2'] },
  day: { label: '日', range: '1-31', examples: ['*', '1', '15', '1,15', '*/7'] },
  month: { label: '月', range: '1-12', examples: ['*', '1', '6', '3,6,9,12', '*/3'] },
  weekday: { label: '星期', range: '0-7 (0和7都表示周日)', examples: ['*', '0', '1', '1,5', '1-5'] },
}

export default function CronGeneratorPage() {
  const [cronFields, setCronFields] = useState<CronField[]>([
    { value: '*', type: 'minute' },
    { value: '*', type: 'hour' },
    { value: '*', type: 'day' },
    { value: '*', type: 'month' },
    { value: '*', type: 'weekday' },
  ])
  
  const [description, setDescription] = useState('')
  const [showHelp, setShowHelp] = useState(false)

  const cronExpression = cronFields.map(field => field.value).join(' ')

  const updateField = (index: number, value: string) => {
    const newFields = [...cronFields]
    newFields[index].value = value
    setCronFields(newFields)
    generateDescription(newFields)
  }

  const generateDescription = (fields: CronField[]) => {
    // 简单的描述生成逻辑
    const [min, hour, day, month, weekday] = fields.map(f => f.value)
    
    let desc = '执行时间: '
    
    if (month !== '*') desc += `${month}月 `
    if (day !== '*') desc += `${day}日 `
    if (weekday !== '*') {
      const weekNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
      if (weekday.includes('-')) {
        desc += `${weekday} `
      } else if (weekday.includes(',')) {
        const days = weekday.split(',').map(d => weekNames[parseInt(d)] || d).join('、')
        desc += `${days} `
      } else {
        desc += `${weekNames[parseInt(weekday)] || weekday} `
      }
    }
    if (hour !== '*') desc += `${hour}时 `
    if (min !== '*') desc += `${min}分`
    
    if (desc === '执行时间: ') desc = '每分钟执行'
    
    setDescription(desc)
  }

  const applyPreset = (preset: string) => {
    const values = preset.split(' ')
    const newFields = cronFields.map((field, index) => ({
      ...field,
      value: values[index] || '*'
    }))
    setCronFields(newFields)
    generateDescription(newFields)
  }

  const resetFields = () => {
    const newFields = cronFields.map(field => ({ ...field, value: '*' }))
    setCronFields(newFields)
    setDescription('')
  }

  const handleCopy = () => {
    copyToClipboard(cronExpression)
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* 页面标题 */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Cron表达式生成器
            </h1>
            <p className="text-muted-foreground">
              可视化生成和编辑Cron表达式，支持预设模板和自定义配置
            </p>
          </div>

          {/* 结果显示区域 */}
          <div className="bg-card rounded-lg border p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">生成的Cron表达式</h2>
              <button
                onClick={() => setShowHelp(!showHelp)}
                className="p-2 text-muted-foreground hover:text-foreground transition-colors"
              >
                <Info className="w-5 h-5" />
              </button>
            </div>
            
            <div className="bg-muted rounded-lg p-4 mb-4">
              <div className="flex items-center justify-between">
                <code className="text-lg font-mono text-foreground">
                  {cronExpression}
                </code>
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-2 px-3 py-1 bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-colors"
                >
                  <Copy className="w-4 h-4" />
                  复制
                </button>
              </div>
            </div>
            
            {description && (
              <p className="text-muted-foreground">{description}</p>
            )}
          </div>

          {/* 帮助信息 */}
          {showHelp && (
            <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-6">
              <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
                Cron表达式格式说明
              </h3>
              <p className="text-blue-800 dark:text-blue-200 text-sm mb-3">
                Cron表达式由5个字段组成：分钟 小时 日 月 星期
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                <div>
                  <strong className="text-blue-900 dark:text-blue-100">特殊字符：</strong>
                  <ul className="text-blue-800 dark:text-blue-200 mt-1 space-y-1">
                    <li>* - 匹配任何值</li>
                    <li>, - 分隔多个值</li>
                    <li>- - 指定范围</li>
                    <li>/ - 指定间隔</li>
                  </ul>
                </div>
                <div>
                  <strong className="text-blue-900 dark:text-blue-100">示例：</strong>
                  <ul className="text-blue-800 dark:text-blue-200 mt-1 space-y-1">
                    <li>0 9 * * 1-5 - 工作日上午9点</li>
                    <li>*/15 * * * * - 每15分钟</li>
                    <li>0 0 1 * * - 每月1号午夜</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 字段编辑器 */}
            <div className="bg-card rounded-lg border p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">字段编辑</h2>
                <button
                  onClick={resetFields}
                  className="flex items-center gap-2 px-3 py-1 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  重置
                </button>
              </div>
              
              <div className="space-y-4">
                {cronFields.map((field, index) => {
                  const desc = fieldDescriptions[field.type]
                  return (
                    <div key={field.type} className="space-y-2">
                      <label className="block text-sm font-medium">
                        {desc.label} ({desc.range})
                      </label>
                      <input
                        type="text"
                        value={field.value}
                        onChange={(e) => updateField(index, e.target.value)}
                        className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                        placeholder="*"
                      />
                      <div className="text-xs text-muted-foreground">
                        示例: {desc.examples.join(', ')}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* 预设模板 */}
            <div className="bg-card rounded-lg border p-6">
              <h2 className="text-xl font-semibold mb-4">常用预设</h2>
              <div className="space-y-3">
                {presetOptions.map((preset, index) => (
                  <button
                    key={index}
                    onClick={() => applyPreset(preset.value)}
                    className="w-full text-left p-3 rounded-lg border border-border hover:bg-muted transition-colors"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-medium text-foreground">
                          {preset.label}
                        </div>
                        <div className="text-sm text-muted-foreground mt-1">
                          {preset.description}
                        </div>
                      </div>
                      <code className="text-xs bg-muted px-2 py-1 rounded">
                        {preset.value}
                      </code>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}