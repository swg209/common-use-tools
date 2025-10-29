'use client'

import { useState } from 'react'
import { Copy, RotateCcw, ArrowRight, FileText, Download } from 'lucide-react'
import { cn, copyToClipboard, downloadFile } from '@/lib/utils'

// YAML解析和Properties转换函数
function parseYaml(yamlText: string): any {
  try {
    // 简单的YAML解析器（仅支持基本格式）
    const lines = yamlText.split('\n')
    const result: any = {}
    const stack: Array<{ obj: any; indent: number }> = [{ obj: result, indent: -1 }]
    
    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#')) continue
      
      const indent = line.length - line.trimStart().length
      const colonIndex = trimmed.indexOf(':')
      
      if (colonIndex === -1) continue
      
      const key = trimmed.substring(0, colonIndex).trim()
      const value = trimmed.substring(colonIndex + 1).trim()
      
      // 调整栈深度
      while (stack.length > 1 && stack[stack.length - 1].indent >= indent) {
        stack.pop()
      }
      
      const current = stack[stack.length - 1].obj
      
      if (value === '' || value === '{}' || value === '[]') {
        // 对象或数组
        current[key] = {}
        stack.push({ obj: current[key], indent })
      } else {
        // 值
        current[key] = value.replace(/^["']|["']$/g, '') // 移除引号
      }
    }
    
    return result
  } catch (error) {
    throw new Error('YAML格式错误: ' + (error as Error).message)
  }
}

function objectToProperties(obj: any, prefix = ''): string {
  const properties: string[] = []
  
  function traverse(current: any, currentPrefix: string) {
    for (const [key, value] of Object.entries(current)) {
      const fullKey = currentPrefix ? `${currentPrefix}.${key}` : key
      
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        traverse(value, fullKey)
      } else if (Array.isArray(value)) {
        value.forEach((item, index) => {
          if (typeof item === 'object') {
            traverse(item, `${fullKey}[${index}]`)
          } else {
            properties.push(`${fullKey}[${index}]=${item}`)
          }
        })
      } else {
        properties.push(`${fullKey}=${value}`)
      }
    }
  }
  
  traverse(obj, prefix)
  return properties.join('\n')
}

const exampleYaml = `# 应用配置示例
server:
  port: 8080
  host: localhost
  ssl:
    enabled: true
    keystore: /path/to/keystore

database:
  url: jdbc:mysql://localhost:3306/mydb
  username: admin
  password: secret
  pool:
    min: 5
    max: 20

logging:
  level:
    root: INFO
    com.example: DEBUG
  file: /var/log/app.log

features:
  - authentication
  - authorization
  - monitoring`

export default function YamlToPropertiesPage() {
  const [yamlInput, setYamlInput] = useState('')
  const [propertiesOutput, setPropertiesOutput] = useState('')
  const [error, setError] = useState('')
  const [isConverting, setIsConverting] = useState(false)

  const convertYamlToProperties = () => {
    if (!yamlInput.trim()) {
      setError('请输入YAML内容')
      return
    }

    setIsConverting(true)
    setError('')

    try {
      const parsed = parseYaml(yamlInput)
      const properties = objectToProperties(parsed)
      setPropertiesOutput(properties)
    } catch (err) {
      setError((err as Error).message)
      setPropertiesOutput('')
    } finally {
      setIsConverting(false)
    }
  }

  const loadExample = () => {
    setYamlInput(exampleYaml)
    setError('')
    setPropertiesOutput('')
  }

  const clearAll = () => {
    setYamlInput('')
    setPropertiesOutput('')
    setError('')
  }

  const copyOutput = () => {
    if (propertiesOutput) {
      copyToClipboard(propertiesOutput)
    }
  }

  const downloadOutput = () => {
    if (propertiesOutput) {
      downloadFile(propertiesOutput, 'application.properties', 'text/plain')
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          {/* 页面标题 */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              YAML转Properties
            </h1>
            <p className="text-muted-foreground">
              将YAML格式配置文件转换为Properties格式，支持嵌套对象和数组
            </p>
          </div>

          {/* 操作按钮 */}
          <div className="flex flex-wrap gap-3 mb-6">
            <button
              onClick={convertYamlToProperties}
              disabled={isConverting || !yamlInput.trim()}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors",
                "bg-primary text-primary-foreground hover:bg-primary/90",
                "disabled:opacity-50 disabled:cursor-not-allowed"
              )}
            >
              <ArrowRight className="w-4 h-4" />
              {isConverting ? '转换中...' : '转换'}
            </button>
            
            <button
              onClick={loadExample}
              className="flex items-center gap-2 px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
            >
              <FileText className="w-4 h-4" />
              加载示例
            </button>
            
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

          {/* 转换区域 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* YAML输入 */}
            <div className="bg-card rounded-lg border p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">YAML输入</h2>
                <span className="text-sm text-muted-foreground">
                  {yamlInput.length} 字符
                </span>
              </div>
              
              <textarea
                value={yamlInput}
                onChange={(e) => setYamlInput(e.target.value)}
                placeholder="请输入YAML内容..."
                className="w-full h-96 px-3 py-2 border border-border rounded-md bg-background text-foreground font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
              
              <div className="mt-3 text-xs text-muted-foreground">
                支持基本的YAML格式，包括嵌套对象、数组和注释
              </div>
            </div>

            {/* Properties输出 */}
            <div className="bg-card rounded-lg border p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">Properties输出</h2>
                <div className="flex gap-2">
                  {propertiesOutput && (
                    <>
                      <button
                        onClick={copyOutput}
                        className="flex items-center gap-1 px-3 py-1 text-sm bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-colors"
                      >
                        <Copy className="w-3 h-3" />
                        复制
                      </button>
                      <button
                        onClick={downloadOutput}
                        className="flex items-center gap-1 px-3 py-1 text-sm border border-border rounded hover:bg-muted transition-colors"
                      >
                        <Download className="w-3 h-3" />
                        下载
                      </button>
                    </>
                  )}
                </div>
              </div>
              
              <textarea
                value={propertiesOutput}
                readOnly
                placeholder="转换后的Properties内容将显示在这里..."
                className="w-full h-96 px-3 py-2 border border-border rounded-md bg-muted text-foreground font-mono text-sm resize-none focus:outline-none"
              />
              
              {propertiesOutput && (
                <div className="mt-3 text-xs text-muted-foreground">
                  共 {propertiesOutput.split('\n').filter(line => line.trim()).length} 行属性
                </div>
              )}
            </div>
          </div>

          {/* 使用说明 */}
          <div className="mt-8 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
            <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-3">
              使用说明
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-800 dark:text-blue-200">
              <div>
                <h4 className="font-medium mb-2">支持的YAML特性：</h4>
                <ul className="space-y-1">
                  <li>• 嵌套对象和属性</li>
                  <li>• 数组和列表</li>
                  <li>• 字符串、数字、布尔值</li>
                  <li>• 注释（以#开头）</li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium mb-2">转换规则：</h4>
                <ul className="space-y-1">
                  <li>• 嵌套对象用点号分隔</li>
                  <li>• 数组元素用[index]表示</li>
                  <li>• 保留原始值类型</li>
                  <li>• 忽略注释和空行</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}