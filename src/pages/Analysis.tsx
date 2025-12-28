import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Brain, Sparkles } from 'lucide-react'
import { useAppStore } from '../store/useAppStore'

export default function Analysis() {
  const { analysis, relationship } = useAppStore()

  if (!analysis) {
    return (
        <div className="text-center py-20">
            <h2 className="text-2xl font-bold text-slate-800">未找到分析结果</h2>
            <Link to="/upload" className="text-indigo-600 hover:underline mt-4 inline-block">开始新的分析</Link>
        </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
            <h2 className="text-3xl font-bold text-slate-900">分析结果</h2>
            <span className="bg-indigo-100 text-indigo-700 px-4 py-1 rounded-full text-sm font-medium capitalize">
                {relationship.type} • {relationship.intimacy}
            </span>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <div className="flex items-center gap-2 mb-4">
                    <Brain className="w-6 h-6 text-indigo-600" />
                    <h3 className="text-xl font-bold text-slate-800">情境背景</h3>
                </div>
                <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">{analysis.context}</p>
            </div>
            
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <div className="flex items-center gap-2 mb-4">
                    <Sparkles className="w-6 h-6 text-pink-600" />
                    <h3 className="text-xl font-bold text-slate-800">心理分析</h3>
                </div>
                <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">{analysis.psychology}</p>
            </div>
        </div>

        <div className="flex justify-end">
            <Link 
                to="/generate" 
                className="flex items-center gap-2 px-8 py-3 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 transition-colors shadow-lg"
            >
                生成回复 <ArrowRight className="w-5 h-5" />
            </Link>
        </div>
    </div>
  )
}
