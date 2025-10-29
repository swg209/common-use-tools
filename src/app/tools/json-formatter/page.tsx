'use client'

import { useState } from 'react'
import { Copy, RotateCcw, Download, Upload, Minimize2, Maximize2, CheckCircle, XCircle } from 'lucide-react'
import { cn, copyToClipboard, downloadFile } from '@/lib/utils'

interface ValidationResult {
  isValid: boolean
  error?: string
  lineNumber?: number
  columnNumber?: number
}

const exampleJson = {
  "name": "开发工具集",
  "version": "1.0.0",
  "description": "提高开发效率的实用工具集合",
  "tools": [
    {
      "id": "cron-generator",
      "name": "Cron表达式生成器",
      "category": "开发工具",
      "features": ["可视化编辑", "预设模板", "表达式验证"]
    },
    {
      "id": "timestamp-converter",
      "name": "时间戳转换器",
      "category": "转换工具",
      "features": ["多格式支持", "实时转换", "相对时间"]
    }
  ],
  "config": {
    "theme": "auto",
    "language": "zh-CN",
    "features": {
      "darkMode": true,
      "autoSave": false,
      "notifications": true
    }
  }
}

export default function JsonFormatterPage() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [indentSize, setIndentSize] = useState(2)
  const [sortKeys, setSortKeys] = useState(false)
  const [validation, setValidation] = useState<ValidationResult>({ isValid: true })
  const [isMinified, setIsMinified] = useState(false)

  // 验证JSON
  const validateJson = (jsonString: string): ValidationResult => {
    if (!jsonString.trim()) {
      return { isValid: true }
    }

    try {
      JSON.parse(jsonString)
      return { isValid: true }
    } catch (error) {
      const err = error as SyntaxError
      const match = err.message.match(/at position (\d+)/)
      let lineNumber, columnNumber

      if (match) {
        const position = parseInt(match[1])
        const lines = jsonString.substring(0, position).split('\n')
        lineNumber = lines.length
        columnNumber = lines[lines.length - 1].length + 1
      }

      return {
        isValid: false,
        error: err.message,
        lineNumber,
        columnNumber
      }
    }
  }

  // 格式化JSON
  const formatJson = () => {
    const validationResult = validateJson(input)
    setValidation(validationResult)

    if (!validationResult.isValid || !input.trim()) {
      setOutput('')
      return
    }

    try {
      let parsed = JSON.parse(input)
      
      if (sortKeys) {
        parsed = sortObjectKeys(parsed)
      }

      const formatted = JSON.stringify(parsed, null, indentSize)
      setOutput(formatted)
      setIsMinified(false)
    } catch (error) {
      setOutput('')
    }
  }

  // 压缩JSON
  const minifyJson = () => {
    const validationResult = validateJson(input)
    setValidation(validationResult)

    if (!validationResult.isValid || !input.trim()) {
      setOutput('')
      return
    }

    try {
      let parsed = JSON.parse(input)
      
      if (sortKeys) {
        parsed = sortObjectKeys(parsed)
      }

      const minified = JSON.stringify(parsed)
      setOutput(minified)
      setIsMinified(true)
    } catch (error) {
      setOutput('')
    }
  }

  // 递归排序对象键
  const sortObjectKeys = (obj: any): any => {
    if (obj === null || typeof obj !== 'object') {
      return obj
    }

    if (Array.isArray(obj)) {
      return obj.map(sortObjectKeys)
    }

    const sortedKeys = Object.keys(obj).sort()
    const sortedObj: any = {}
    
    for (const key of sortedKeys) {
      sortedObj[key] = sortObjectKeys(obj[key])
    }
    
    return sortedObj
  }

  // 加载示例
  const loadExample = () => {
    const exampleString = JSON.stringify(exampleJson, null, 2)
    setInput(exampleString)
    setOutput('')
    setValidation({ isValid: true })
  }

  // 清空内容
  const clearAll = () => {
    setInput('')
    setOutput('')
    setValidation({ isValid: true })
  }

  // 复制结果
  const copyResult = () => {
    if (output) {
      copyToClipboard(output)
    }
  }

  // 下载结果
  const downloadResult = () => {
    if (output) {
      const filename = isMinified ? 'formatted.min.json' : 'formatted.json'
      downloadFile(output, filename, 'application/json')
    }
  }

  // 文件上传处理
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file && file.type === 'application/json') {
      const reader = new FileReader()
      reader.onload = (e) => {
        const content = e.target?.result as string
        setInput(content)
        setOutput('')
        setValidation({ isValid: true })
      }
      reader.readAsText(file)
    }
    // 重置文件输入
    event.target.value = ''
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          {/* 页面标题 */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              JSON格式化工具
            </h1>
            <p className="text-muted-foreground">
              JSON数据的格式化、压缩、验证和美化工具
            </p>
          </div>

          {/* 工具栏 */}
          <div className="bg-card rounded-lg border p-4 mb-6">
            <div className="flex flex-wrap items-center gap-4">
              {/* 操作按钮 */}
              <div className="flex gap-2">
                <button
                  onClick={formatJson}
                  className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                >
                  <Maximize2 className="w-4 h-4" />
                  格式化
                </button>
                
                <button
                  onClick={minifyJson}
                  className="flex items-center gap-2 px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
                >
                  <Minimize2 className="w-4 h-4" />
                  压缩
                </button>
                
                <button
                  onClick={loadExample}
                  className="flex items-center gap-2 px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
                >
                  示例
                </button>
                
                <button
                  onClick={clearAll}
                  className="flex items-center gap-2 px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  清空
                </button>
              </div>

              {/* 文件上传 */}
              <div className="flex items-center gap-2">
                <label className="flex items-center gap-2 px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors cursor-pointer">
                  <Upload className="w-4 h-4" />
                  上传JSON
                  <input
                    type="file"
                    accept=".json,application/json"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {/* 设置选项 */}
              <div className="flex items-center gap-4 ml-auto">
                <div className="flex items-center gap-2">
                  <label className="text-sm font-medium">缩进大小:</label>
                  <select
                    value={indentSize}
                    onChange={(e) => setIndentSize(parseInt(e.target.value))}
                    className="px-2 py-1 border border-border rounded bg-background text-foreground"
                  >
                    <option value={2}>2空格</option>
                    <option value={4}>4空格</option>
                    <option value={8}>8空格</option>
                  </select>
                </div>
                
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={sortKeys}
                    onChange={(e) => setSortKeys(e.target.checked)}
                    className="rounded"
                  />
                  排序键名
                </label>
              </div>
            </div>
          </div>

          {/* 主要内容区域 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 输入区域 */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">输入JSON</h3>
                <div className="flex items-center gap-2">
                  {validation.isValid ? (
                    <div className="flex items-center gap-1 text-green-600 dark:text-green-400">
                      <CheckCircle className="w-4 h-4" />
                      <span className="text-sm">有效</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 text-red-600 dark:text-red-400">
                      <XCircle className="w-4 h-4" />
                      <span className="text-sm">无效</span>
                    </div>
                  )}
                </div>
              </div>
              
              <textarea
                value={input}
                onChange={(e) => {
                  setInput(e.target.value)
                  setOutput('')
                  setValidation(validateJson(e.target.value))
                }}
                placeholder="在此粘贴或输入JSON数据..."
                className="w-full h-96 px-3 py-2 border border-border rounded-lg bg-background text-foreground font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
              
              {/* 错误信息 */}
              {!validation.isValid && validation.error && (
                <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
                  <p className="text-red-800 dark:text-red-200 text-sm font-medium mb-1">
                    JSON语法错误
                  </p>
                  <p className="text-red-700 dark:text-red-300 text-sm">
                    {validation.error}
                  </p>
                  {validation.lineNumber && validation.columnNumber && (
                    <p className="text-red-600 dark:text-red-400 text-xs mt-1">
                      位置: 第{validation.lineNumber}行，第{validation.columnNumber}列
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* 输出区域 */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">
                  输出结果 {isMinified && <span className="text-sm text-muted-foreground">(已压缩)</span>}
                </h3>
                {output && (
                  <div className="flex gap-2">
                    <button
                      onClick={copyResult}
                      className="flex items-center gap-1 px-3 py-1 text-sm border border-border rounded hover:bg-muted transition-colors"
                    >
                      <Copy className="w-3 h-3" />
                      复制
                    </button>
                    <button
                      onClick={downloadResult}
                      className="flex items-center gap-1 px-3 py-1 text-sm border border-border rounded hover:bg-muted transition-colors"
                    >
                      <Download className="w-3 h-3" />
                      下载
                    </button>
                  </div>
                )}
              </div>
              
              <textarea
                value={output}
                readOnly
                placeholder="格式化后的JSON将显示在这里..."
                className="w-full h-96 px-3 py-2 border border-border rounded-lg bg-muted text-foreground font-mono text-sm resize-none focus:outline-none"
              />
              
              {/* 统计信息 */}
              {output && (
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>字符数: {output.length.toLocaleString()}</span>
                  <span>行数: {output.split('\n').length.toLocaleString()}</span>
                  <span>大小: {new Blob([output]).size.toLocaleString()} bytes</span>
                </div>
              )}
            </div>
          </div>

          {/* 使用说明 */}
          <div className="mt-8 bg-card rounded-lg border p-6">
            <h3 className="text-lg font-semibold mb-4">使用说明</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-muted-foreground">
              <div>
                <h4 className="font-medium text-foreground mb-2">功能特性</h4>
                <ul className="space-y-1">
                  <li>• JSON格式化和美化</li>
                  <li>• JSON压缩和最小化</li>
                  <li>• 实时语法验证</li>
                  <li>• 键名排序</li>
                  <li>• 文件上传和下载</li>
                  <li>• 自定义缩进大小</li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium text-foreground mb-2">操作提示</h4>
                <ul className="space-y-1">
                  <li>• 支持拖拽上传JSON文件</li>
                  <li>• 可以设置2、4、8空格缩进</li>
                  <li>• 启用键名排序可按字母顺序排列</li>
                  <li>• 错误提示会显示具体位置</li>
                  <li>• 一键复制和下载结果</li>
                  <li>• 实时显示字符和行数统计</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}