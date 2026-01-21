// 文件路径: components/OCRUploader.tsx
'use client'
import { useState } from 'react'
import Tesseract from 'tesseract.js'
import { Upload, Loader2, CheckCircle, AlertCircle } from 'lucide-react'
import { addTransaction } from '@/app/actions'

export default function OCRUploader() {
  const [loading, setLoading] = useState(false)
  const [logs, setLogs] = useState<string[]>([])

  const processImage = async (file: File) => {
    setLoading(true)
    setLogs(prev => [`⏳ 正在分析图片: ${file.name}...`, ...prev])
    
    try {
      // 1. 开始识别
      const { data: { text } } = await Tesseract.recognize(
        file,
        'chi_sim', // 使用简体中文库
        { logger: m => {
             // 这里的日志太多，我们只在控制台打印，不显示在界面上
             if (m.status === 'recognizing text') console.log(m.progress)
          } 
        }
      )

      // 2. 按行切割文本，逐行分析
      const lines = text.split('\n')
      let foundCount = 0

      for (const line of lines) {
        // 清理这一行的空白字符
        const cleanLine = line.trim()
        if (!cleanLine) continue

        // 核心正则：匹配类似 "-23.50", "¥23.50", "23.50" 这样的金额格式
        // \d+\.\d{2} 表示匹配 "数字.两位小数"
        const priceMatch = cleanLine.match(/([-+¥]?\s?\d+\.\d{2})/)

        if (priceMatch) {
          // 提取金额字符串，去掉 ¥ 和 空格
          const rawAmountStr = priceMatch[1].replace(/[¥\s+]/g, '')
          const amount = parseFloat(rawAmountStr)

          // 过滤掉金额为 0 或者 NaN 的无效数据
          // 过滤掉看起来像年份的误判 (比如 2024.05) -> 简单的策略是金额通常不等于 2024/2025 等整数
          if (!isNaN(amount) && amount !== 0 && Math.abs(amount) !== 2024 && Math.abs(amount) !== 2025) {
            
            // 提取描述：把金额从这一行里挖掉，剩下的就是商户名
            let description = cleanLine.replace(priceMatch[0], '').trim()
            
            // 清理掉一些常见的 OCR 杂讯符号
            description = description.replace(/[<>«»()（）]/g, '').trim()
            
            // 如果描述太短（比如只剩一个字），可能是误识别，给个默认值
            if (description.length < 2) description = "未知商户/杂项"

            // 存入数据库 (默认作为支出 EXPENSE，取绝对值)
            await addTransaction({
              amount: Math.abs(amount), 
              category: '自动识别', 
              type: 'EXPENSE',
              isFixed: false,
              description: description || `识别项`
            })

            foundCount++
          }
        }
      }

      if (foundCount > 0) {
        setLogs(prev => [`✅ 成功识别并录入 ${foundCount} 笔交易`, ...prev])
      } else {
        setLogs(prev => [`⚠️ 图片中未发现有效的金额数据 (需包含小数点，如 12.00)`, ...prev])
      }

    } catch (err) {
      console.error(err)
      setLogs(prev => [`❌ 识别出错: 请重试`, ...prev])
    } finally {
      setLoading(false)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      Array.from(e.target.files).forEach(processImage)
    }
  }

  return (
    <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:bg-gray-50 transition bg-white">
      <label className="cursor-pointer flex flex-col items-center">
        {loading ? (
          <Loader2 className="animate-spin text-blue-500 mb-2 h-8 w-8" />
        ) : (
          <Upload className="text-gray-400 mb-2 h-8 w-8" />
        )}
        <span className="text-gray-700 font-bold text-lg">点击上传账单截图</span>
        <span className="text-xs text-gray-400 mt-2">支持微信/支付宝账单列表（需含小数点，如 25.00）</span>
        <input type="file" multiple accept="image/*" className="hidden" onChange={handleFileChange} />
      </label>
      
      {/* 识别日志区域 */}
      {logs.length > 0 && (
        <div className="mt-4 text-left max-h-40 overflow-y-auto bg-gray-50 p-3 rounded-lg border border-gray-100">
          {logs.map((log, i) => (
            <div key={i} className="text-xs text-gray-600 mb-1 flex items-center">
              {log.includes('✅') ? <CheckCircle className="w-3 h-3 mr-1 text-green-500"/> : 
               log.includes('❌') || log.includes('⚠️') ? <AlertCircle className="w-3 h-3 mr-1 text-red-500"/> : 
               <Loader2 className="w-3 h-3 mr-1 animate-spin"/>}
              {log}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}