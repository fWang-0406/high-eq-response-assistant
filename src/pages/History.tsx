import React, { useEffect, useState } from 'react'
import { Loader2, MessageSquare, Calendar, ChevronRight } from 'lucide-react'
import { useAuthStore } from '../store/useAuthStore'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '../store/useAppStore'

export default function History() {
  const [history, setHistory] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const { setAnalysisData } = useAppStore()

  useEffect(() => {
    if (!user) {
        setLoading(false)
        return
    }

    fetch(`/api/history?userId=${user.id}`)
        .then(res => res.json())
        .then(data => {
            if (data.success) setHistory(data.history)
        })
        .finally(() => setLoading(false))
  }, [user])

  const handleViewDetails = (item: any) => {
      // Re-hydrate the store and navigate to generate page to view details
      // Note: In a real app we might want a dedicated details page or modal
      setAnalysisData({
          content: item.content,
          relationship: { type: item.relationship_type, intimacy: item.intimacy_level },
          analysis: item.analysis_result,
          sessionId: item.id
      })
      
      // Map saved responses to the format expected by Generate page
      const savedResponses = item.generated_responses?.map((r: any) => ({
          text: r.response_text,
          style: r.style_type
      })) || []

      navigate('/generate', { state: { initialResponses: savedResponses } })
  }

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin" /></div>

  return (
    <div className="max-w-4xl mx-auto space-y-8">
        <h2 className="text-3xl font-bold text-slate-900">分析历史</h2>
        
        {!user ? (
            <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
                <p className="text-slate-600 mb-4">请登录以查看您的历史记录。</p>
                <button 
                    onClick={() => navigate('/auth')}
                    className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                    登录
                </button>
            </div>
        ) : history.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
                <p className="text-slate-500 mb-2">暂无历史记录。</p>
                <button 
                    onClick={() => navigate('/upload')}
                    className="mt-4 px-6 py-2 border border-indigo-600 text-indigo-600 rounded-lg hover:bg-indigo-50 transition-colors"
                >
                    开始新的分析
                </button>
            </div>
        ) : (
            <div className="grid gap-4">
                {history.map((item) => (
                    <div 
                        key={item.id} 
                        className="bg-white p-6 rounded-xl border border-slate-200 hover:border-indigo-300 hover:shadow-md transition-all cursor-pointer group"
                        onClick={() => handleViewDetails(item)}
                    >
                        <div className="flex justify-between items-start mb-3">
                            <div className="flex items-center gap-2">
                                <span className="px-2 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold uppercase rounded tracking-wider">
                                    {item.relationship_type}
                                </span>
                                <span className="text-xs text-slate-400 flex items-center gap-1">
                                    <Calendar className="w-3 h-3" />
                                    {new Date(item.created_at).toLocaleDateString()}
                                </span>
                            </div>
                            <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-indigo-500 transition-colors" />
                        </div>
                        
                        <div className="flex gap-4">
                            <div className="hidden sm:flex flex-col items-center gap-1 min-w-[3rem]">
                                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                                    <MessageSquare className="w-5 h-5" />
                                </div>
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-slate-800 font-medium line-clamp-1 mb-1">
                                    {/* Try to extract a title or intent from context if possible, otherwise use content snippet */}
                                    对话分析
                                </p>
                                <p className="text-slate-500 text-sm line-clamp-2">
                                    {item.content}
                                </p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        )}
    </div>
  )
}
