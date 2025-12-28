import React, { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { Loader2, Copy, Check, Lightbulb, BrainCircuit } from 'lucide-react'
import { useAppStore } from '../store/useAppStore'
import { useAuthStore } from '../store/useAuthStore'

export default function Generate() {
  const location = useLocation()
  const { analysis, sessionId, intent: storedIntent } = useAppStore()
  const { user } = useAuthStore()
  const [intent, setIntent] = useState(storedIntent || 'polite')
  const [tone, setTone] = useState('friendly')
  const [format, setFormat] = useState('text')
  const [isGenerating, setIsGenerating] = useState(false)
  const [responses, setResponses] = useState<Array<{text: string, style: string}>>([])
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)

  useEffect(() => {
    // If we have initial responses passed from navigation (from Upload page), set them
    if (location.state?.initialResponses) {
        setResponses(location.state.initialResponses)
    }
  }, [location.state])

  const handleGenerate = async () => {
    setIsGenerating(true)
    try {
        const res = await fetch('/api/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                analysis,
                intent,
                tone,
                format,
                sessionId,
                userId: user?.id
            })
        })
        const data = await res.json()
        if (data.success) {
            setResponses(data.responses)
        } else {
            alert('生成失败')
        }
    } catch (e) {
        console.error(e)
    } finally {
        setIsGenerating(false)
    }
  }

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text)
    setCopiedIndex(index)
    setTimeout(() => setCopiedIndex(null), 2000)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
        <div>
            <h2 className="text-3xl font-bold text-slate-900">分析与回复</h2>
            <p className="text-slate-600 mt-2">查看心理分析结果并选择您的回复。</p>
        </div>

        {/* Analysis Summary */}
        {analysis ? (
            <div className="bg-gradient-to-br from-indigo-50 to-white p-6 rounded-xl shadow-sm border border-indigo-100 space-y-6">
                 {/* Context Summary First */}
                 <div className="flex items-start gap-4">
                     <div className="p-2 bg-amber-100 rounded-lg text-amber-600 shrink-0">
                        <Lightbulb className="w-6 h-6" />
                    </div>
                     <div className="space-y-2 flex-1">
                        <h3 className="text-lg font-semibold text-slate-900">情境总结</h3>
                        <p className="text-slate-700 leading-relaxed">
                            {typeof analysis.context === 'string' ? analysis.context : JSON.stringify(analysis.context || '')}
                        </p>
                    </div>
                </div>

                <div className="h-px bg-indigo-100 w-full"></div>

                {/* Psychological Analysis Second */}
                <div className="flex items-start gap-4">
                    <div className="p-2 bg-indigo-100 rounded-lg text-indigo-600 shrink-0">
                        <BrainCircuit className="w-6 h-6" />
                    </div>
                    <div className="space-y-2 flex-1">
                        <h3 className="text-lg font-semibold text-slate-900">心理与意图分析</h3>
                        <div className="text-slate-700 space-y-2">
                            {/* Render text with better formatting: handle newlines and bullet points */}
                            {(typeof analysis.psychology === 'string' ? analysis.psychology : JSON.stringify(analysis.psychology || ''))
                                .split('\n').map((line, i) => {
                                    const trimmed = line.trim();
                                    if (!trimmed) return <div key={i} className="h-2"></div>;
                                    // Check for list items (starting with -, *, or numbers)
                                    if (trimmed.match(/^[-*•]|\d+\./)) {
                                        return (
                                            <div key={i} className="flex gap-2 ml-1">
                                                <span className="text-indigo-400 font-bold">•</span>
                                                <span className="flex-1">{trimmed.replace(/^[-*•]|\d+\.\s*/, '')}</span>
                                            </div>
                                        )
                                    }
                                    return <p key={i} className="leading-relaxed">{line}</p>;
                                })
                            }
                        </div>
                    </div>
                </div>
            </div>
        ) : (
            <div className="p-8 text-center bg-slate-50 rounded-xl border border-slate-200">
                <p className="text-slate-500 mb-4">未找到分析数据。请开始新的分析。</p>
                <a href="/upload" className="text-indigo-600 font-medium hover:underline">前往上传</a>
            </div>
        )}

        {/* Controls */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 grid md:grid-cols-4 gap-4 items-end">
             <div className="space-y-1">
                <label className="text-sm font-medium text-slate-700">意图</label>
                <div className="relative">
                    <input 
                        type="text" 
                        className="w-full p-2 border rounded-md" 
                        value={intent} 
                        onChange={e => setIntent(e.target.value)}
                        placeholder="例如：委婉拒绝"
                        list="intent-options"
                    />
                    <datalist id="intent-options">
                        <option value="polite">礼貌</option>
                        <option value="apology">道歉</option>
                        <option value="refusal">拒绝</option>
                        <option value="request">请求</option>
                        <option value="flirty">调情</option>
                    </datalist>
                </div>
             </div>
             <div className="space-y-1">
                <label className="text-sm font-medium text-slate-700">语气</label>
                <select className="w-full p-2 border rounded-md" value={tone} onChange={e => setTone(e.target.value)}>
                    <option value="friendly">友好</option>
                    <option value="professional">专业</option>
                    <option value="casual">随意</option>
                    <option value="firm">坚定</option>
                    <option value="empathetic">共情</option>
                </select>
             </div>
             <div className="space-y-1">
                <label className="text-sm font-medium text-slate-700">格式</label>
                <select className="w-full p-2 border rounded-md" value={format} onChange={e => setFormat(e.target.value)}>
                    <option value="text">短消息</option>
                    <option value="email">邮件</option>
                    <option value="short">简短有力</option>
                </select>
             </div>
             <button 
                onClick={handleGenerate}
                disabled={isGenerating}
                className="px-4 py-2 bg-indigo-600 text-white rounded-md font-medium hover:bg-indigo-700 disabled:opacity-50 flex items-center justify-center"
             >
                {isGenerating ? <Loader2 className="animate-spin w-5 h-5" /> : '生成'}
             </button>
        </div>

        {/* Results */}
        {responses.length > 0 && (
            <div className="grid gap-6">
                {responses.map((resp, idx) => (
                    <div key={idx} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 relative group hover:border-indigo-300 transition-colors">
                        <div className="absolute top-4 right-4">
                            <button 
                                onClick={() => handleCopy(resp.text, idx)}
                                className="p-2 text-slate-400 hover:text-indigo-600 transition-colors"
                                title="复制"
                            >
                                {copiedIndex === idx ? <Check className="w-5 h-5 text-green-500" /> : <Copy className="w-5 h-5" />}
                            </button>
                        </div>
                        <div className="mb-2">
                            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 border border-slate-200 px-2 py-1 rounded">
                                选项 {idx + 1} • {resp.style}
                            </span>
                        </div>
                        <p className="text-slate-800 text-lg whitespace-pre-wrap">{resp.text}</p>
                    </div>
                ))}
            </div>
        )}
    </div>
  )
}
