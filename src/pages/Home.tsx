import React from 'react'
import { Link } from 'react-router-dom'
import { MessageCircle, Heart, Zap, Shield } from 'lucide-react'

export default function Home() {
  return (
    <div className="space-y-16 py-8">
      {/* Hero Section */}
      <section className="text-center space-y-8">
        <div className="space-y-4">
            <h1 className="text-5xl md:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight">
            你的 <span className="text-indigo-600 relative">
                私人社交军师
                <svg className="absolute -bottom-2 left-0 w-full h-2 text-indigo-200" viewBox="0 0 100 10" preserveAspectRatio="none">
                    <path d="M0 5 Q 50 10 100 5" stroke="currentColor" strokeWidth="4" fill="none" />
                </svg>
            </span>
            </h1>
            <p className="text-xl md:text-2xl text-slate-500 max-w-3xl mx-auto font-medium">
            不懂如何高情商回复？让 AI 帮你读懂言外之意。
            </p>
        </div>
        
        <div className="flex flex-wrap justify-center gap-4 text-sm font-medium text-slate-500">
            <span className="px-3 py-1 bg-pink-50 text-pink-600 rounded-full border border-pink-100">❤️ 恋爱军师</span>
            <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full border border-blue-100">💼 职场秘书</span>
            <span className="px-3 py-1 bg-amber-50 text-amber-600 rounded-full border border-amber-100">🤝 社交达人</span>
            <span className="px-3 py-1 bg-green-50 text-green-600 rounded-full border border-green-100">🛡️ 矛盾调解</span>
        </div>

        <div className="flex justify-center gap-4 pt-4">
          <Link
            to="/upload"
            className="px-10 py-4 bg-indigo-600 text-white font-bold text-lg rounded-xl shadow-xl shadow-indigo-200 hover:bg-indigo-700 hover:shadow-2xl hover:-translate-y-1 transition-all duration-200"
          >
            立即开始分析
          </Link>
          <a
            href="#features"
            className="px-10 py-4 bg-white text-slate-700 font-bold text-lg rounded-xl shadow-md border border-slate-200 hover:bg-slate-50 hover:border-slate-300 transition-all duration-200"
          >
            了解功能
          </a>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="grid md:grid-cols-3 gap-8">
        <FeatureCard
          icon={<MessageCircle className="w-10 h-10 text-blue-500" />}
          title="深度情境分析"
          description="不仅仅是字面意思。AI 会结合时间线、回复频率和上下文，精准解读当前的对话局势。"
        />
        <FeatureCard
          icon={<Heart className="w-10 h-10 text-pink-500" />}
          title="心理意图洞察"
          description="对方是在试探？还是在敷衍？系统会为您揭示对方潜意识里的真实态度和心理活动。"
        />
        <FeatureCard
          icon={<Zap className="w-10 h-10 text-amber-500" />}
          title="定制化回复"
          description="提供多种风格的高情商回复方案。无论是想要挽回、拒绝还是破冰，都能找到最合适的措辞。"
        />
      </section>

      {/* How it works */}
      <section className="bg-gradient-to-br from-indigo-50 via-white to-blue-50 rounded-3xl p-10 md:p-16 border border-indigo-100 shadow-sm">
        <h2 className="text-3xl font-bold text-center mb-12 text-slate-900">只需简单三步</h2>
        <div className="grid md:grid-cols-3 gap-8 text-center relative">
          {/* Connector Line (Desktop) */}
          <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-0.5 bg-indigo-100 -z-10"></div>
          
          <Step 
            number="1" 
            title="上传对话" 
            desc="截图或复制聊天记录，告诉我们您的关系和目标。" 
          />
          <Step 
            number="2" 
            title="智能分析" 
            desc="AI 深度剖析对话脉络，解读对方心理。" 
          />
          <Step 
            number="3" 
            title="获取方案" 
            desc="获得 3 个不同风格的回复建议，复制即用。" 
          />
        </div>
      </section>
    </div>
  )
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
      <div className="mb-4">{icon}</div>
      <h3 className="text-xl font-bold mb-2 text-slate-900">{title}</h3>
      <p className="text-slate-600">{description}</p>
    </div>
  )
}

function Step({ number, title, desc }: { number: string, title: string, desc: string }) {
  return (
    <div className="relative">
      <div className="w-10 h-10 bg-indigo-600 text-white rounded-full flex items-center justify-center mx-auto mb-3 font-bold text-lg">
        {number}
      </div>
      <h4 className="font-bold text-lg mb-1">{title}</h4>
      <p className="text-sm text-slate-600">{desc}</p>
    </div>
  )
}
