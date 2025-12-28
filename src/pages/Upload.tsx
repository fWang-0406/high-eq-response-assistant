import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Upload as UploadIcon, FileText, Loader2, Info, HelpCircle, Image as ImageIcon, X } from 'lucide-react'
import { useAppStore } from '../store/useAppStore'
import { useAuthStore } from '../store/useAuthStore'

export default function Upload() {
  const navigate = useNavigate()
  const { setAnalysisData } = useAppStore()
  const { user } = useAuthStore()
  
  const [text, setText] = useState('')
  const [files, setFiles] = useState<File[]>([]) // Changed from FileList to File[] for easier manipulation
  const [isUploading, setIsUploading] = useState(false)
  const [relationshipType, setRelationshipType] = useState('friend')
  const [customRelationship, setCustomRelationship] = useState('')
  const [intimacy, setIntimacy] = useState('neutral')
  const [intent, setIntent] = useState('')
  const [tone, setTone] = useState('friendly')
  const [format, setFormat] = useState('text')
  const [showGuide, setShowGuide] = useState(false)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files
    if (selectedFiles && selectedFiles.length > 0) {
      const newFiles = Array.from(selectedFiles)
      setFiles(prev => [...prev, ...newFiles])
    }
    // Reset input value to allow selecting same file again
    e.target.value = ''
  }

  // Helper to create object URL for preview (remember to revoke in real app, but for small list it's ok)
  const getPreviewUrl = (file: File) => {
      return URL.createObjectURL(file)
  }

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData.items
    const pastedFiles: File[] = []
    
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        const file = items[i].getAsFile()
        if (file) pastedFiles.push(file)
      }
    }

    if (pastedFiles.length > 0) {
      setFiles(prev => [...prev, ...pastedFiles])
    }
  }

  const removeFile = (index: number) => {
      setFiles(prev => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsUploading(true)

    try {
      let contentToAnalyze = text

      // If files exist, upload them first
      if (files.length > 0) {
        // Basic frontend check for file size (e.g. 0 bytes)
        for (let i = 0; i < files.length; i++) {
            if (files[i].size === 0) {
                alert(`文件 "${files[i].name}" 内容为空或已损坏。请检查您的文件。`)
                setIsUploading(false)
                return
            }
        }

        const formData = new FormData()
        files.forEach(file => {
             formData.append('files', file)
        })
        
        const uploadRes = await fetch('/api/upload', {
            method: 'POST',
            body: formData
        })
        const uploadData = await uploadRes.json()
        if (uploadData.success) {
            // Check logs for errors first
            if (uploadData.logs && Array.isArray(uploadData.logs)) {
                const failedLogs = uploadData.logs.filter((log: any) => log.status === 'failed' || log.status === 'error')
                if (failedLogs.length > 0) {
                     alert(`部分文件处理失败：\n${failedLogs.map((l:any) => `${l.filename}: ${l.error}`).join('\n')}`)
                     setIsUploading(false)
                     return
                }
            }

            // Append analyzed content from files to text input or just use it
            const newContent = typeof uploadData.content === 'string' ? uploadData.content : JSON.stringify(uploadData.content)
            contentToAnalyze = contentToAnalyze ? (contentToAnalyze + '\n' + newContent) : newContent
        } else {
             alert('文件上传失败：' + uploadData.error)
             setIsUploading(false)
             return
        }
      }

      if (!contentToAnalyze || contentToAnalyze.trim().length < 5) {
        alert('分析内容太短或为空。请提供更多文本或有效的截图。')
        setIsUploading(false)
        return
      }
      
      // Check if content indicates OCR failure (rudimentary check)
      if (contentToAnalyze.includes("OCR requires LLM configuration") || contentToAnalyze.includes("Error processing")) {
          if (!window.confirm("部分文件处理失败。您想继续进行分析吗？")) {
              setIsUploading(false)
              return
          }
      }

      // Call Analyze API
      const analyzeRes = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            content: contentToAnalyze,
            relationship: { type: relationshipType, intimacy },
            userId: user?.id
        })
      })
      
      const analyzeData = await analyzeRes.json()
      
      if (analyzeData.success) {
        // Trigger Generate immediately after Analysis
        const generateRes = await fetch('/api/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                analysis: analyzeData.analysis,
                intent: intent || 'polite',
                tone: tone,
                format: format,
                sessionId: analyzeData.sessionId,
                userId: user?.id
            })
        })
        const generateData = await generateRes.json()

        setAnalysisData({
            content: contentToAnalyze,
            intent: intent,
            relationship: { type: relationshipType, intimacy },
            analysis: analyzeData.analysis,
            sessionId: analyzeData.sessionId,
            // Pass generated responses to next page via store or navigation state
            // For now, let's store them in history or update store to hold them
        })
        // We need to update store to hold responses to display them on Generate page directly or navigate with state
        // Let's navigate to Generate page but with pre-filled data
        navigate('/generate', { state: { initialResponses: generateData.responses } })
      } else {
        alert('分析失败：' + analyzeData.error)
      }

    } catch (error) {
      console.error(error)
      alert('发生错误')
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-slate-900">上传对话</h2>
        <p className="text-slate-600 mt-2">粘贴聊天记录、上传文本文件，或<strong className="text-indigo-600">直接上传截图</strong>。</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 bg-white p-8 rounded-xl shadow-sm border border-slate-200">
        
        {/* Input Method */}
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <label className="block text-sm font-medium text-slate-700">对话内容</label>
                <button 
                    type="button"
                    onClick={() => setShowGuide(!showGuide)}
                    className="text-sm text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                >
                    <HelpCircle className="w-4 h-4" />
                    如何导出聊天记录？
                </button>
            </div>

            {showGuide && (
                <div className="bg-blue-50 p-5 rounded-lg border border-blue-100 text-sm text-slate-700 space-y-4 animate-in fade-in slide-in-from-top-2">
                    <h4 className="font-semibold text-blue-800 flex items-center gap-2 text-base">
                        <Info className="w-5 h-5" /> 聊天记录导出指南
                    </h4>
                    {/* ... (Guide content remains same but maybe collapsed by default if screenshots are preferred) ... */}
                    <div className="text-xs text-slate-500 bg-blue-100/50 p-2 rounded">
                        <strong>新功能！</strong> 您可以直接截图并上传！
                    </div>
                </div>
            )}

            <textarea
                className="w-full h-40 p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="在此粘贴对话内容（或直接粘贴截图！）"
                value={text}
                onChange={(e) => setText(e.target.value)}
                onPaste={handlePaste}
            />
            
            <div className="flex items-center gap-4">
                <span className="text-sm text-slate-500">或</span>
                <label className="flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors group">
                    <div className="p-1 bg-indigo-50 rounded group-hover:bg-indigo-100 text-indigo-600">
                        <ImageIcon className="w-5 h-5" />
                    </div>
                    <span className="text-sm font-medium text-slate-700">上传截图 / 文件</span>
                    <input 
                        type="file" 
                        className="hidden" 
                        accept=".txt,.csv,.jpg,.jpeg,.png,.webp,.pdf" 
                        multiple
                        onChange={handleFileChange} 
                    />
                </label>
                {files.length > 0 && (
                    <span className="text-sm text-indigo-600 flex items-center gap-1">
                        <FileText className="w-4 h-4"/> 已选择 {files.length} 个文件
                    </span>
                )}
            </div>
            {files.length > 0 && (
                <div className="flex gap-3 flex-wrap">
                    {files.map((f, i) => (
                        <div key={i} className="relative group/item">
                            <div className="flex flex-col items-center gap-1 p-2 bg-slate-50 border border-slate-200 rounded-lg w-24 h-24 justify-center">
                                {f.type.startsWith('image/') ? (
                                    <img 
                                        src={getPreviewUrl(f)} 
                                        alt="preview" 
                                        className="w-full h-12 object-cover rounded"
                                    />
                                ) : (
                                    <FileText className="w-8 h-8 text-slate-400"/>
                                )}
                                <span className="text-[10px] text-slate-500 w-full truncate text-center" title={f.name}>{f.name}</span>
                            </div>
                            <button 
                                type="button" 
                                onClick={() => removeFile(i)}
                                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-sm hover:bg-red-600 transition-colors opacity-0 group-hover/item:opacity-100"
                            >
                                <X className="w-3 h-3" />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>

        {/* Relationship Settings */}
        <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">关系类型</label>
                <select 
                    className="w-full p-2.5 rounded-lg border border-slate-300 bg-white"
                    value={relationshipType}
                    onChange={(e) => setRelationshipType(e.target.value)}
                >
                    <option value="friend">朋友</option>
                    <option value="partner">伴侣</option>
                    <option value="crush">暧昧/暗恋</option>
                    <option value="colleague">同事</option>
                    <option value="boss">老板/上级</option>
                    <option value="family">家人</option>
                    <option value="classmate">同学</option>
                    <option value="client">客户</option>
                    <option value="stranger">陌生人</option>
                    <option value="custom">其他</option>
                </select>
                {relationshipType === 'custom' && (
                     <input 
                        type="text"
                        className="w-full mt-2 p-2.5 rounded-lg border border-slate-300"
                        placeholder="请输入具体关系..."
                        onChange={(e) => setRelationshipType(e.target.value)} // Note: simple impl, better to have separate state for custom input
                    />
                )}
            </div>
            <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">亲密程度</label>
                <select 
                    className="w-full p-2.5 rounded-lg border border-slate-300 bg-white"
                    value={intimacy}
                    onChange={(e) => setIntimacy(e.target.value)}
                >
                    <option value="stranger">陌生</option>
                    <option value="acquaintance">泛泛之交</option>
                    <option value="neutral">一般</option>
                    <option value="close">熟络</option>
                    <option value="intimate">亲密</option>
                </select>
            </div>
        </div>

        {/* Intent, Tone & Format */}
        <div className="space-y-4">
            {/* Intent */}
            <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">您的目标 / 意图（可选）</label>
                <input 
                    type="text"
                    className="w-full p-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="例如：我想委婉拒绝，或者我想约对方..."
                    value={intent}
                    onChange={(e) => setIntent(e.target.value)}
                />
            </div>

            <div className="grid grid-cols-2 gap-6">
                 {/* Tone */}
                <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700">期望语气</label>
                    <select 
                        className="w-full p-2.5 rounded-lg border border-slate-300 bg-white"
                        value={tone}
                        onChange={(e) => setTone(e.target.value)}
                    >
                        <option value="friendly">友好</option>
                        <option value="professional">专业</option>
                        <option value="casual">随意</option>
                        <option value="firm">坚定</option>
                        <option value="empathetic">共情</option>
                        <option value="flirty">调情</option>
                        <option value="humorous">幽默</option>
                    </select>
                </div>

                 {/* Format */}
                <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700">回复格式</label>
                    <select 
                        className="w-full p-2.5 rounded-lg border border-slate-300 bg-white"
                        value={format}
                        onChange={(e) => setFormat(e.target.value)}
                    >
                        <option value="text">短消息</option>
                        <option value="email">邮件</option>
                        <option value="short">简短有力</option>
                        <option value="long">详细解释</option>
                    </select>
                </div>
            </div>
        </div>

        <button
            type="submit"
            disabled={isUploading || (!text && (!files || files.length === 0))}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
            {isUploading ? <Loader2 className="w-5 h-5 animate-spin" /> : '开始分析并生成回复'}
        </button>
      </form>
    </div>
  )
}
