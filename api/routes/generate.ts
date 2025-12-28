import { Router } from 'express'
import { openai, anthropic, hasLLM, modelName } from '../lib/llm'
import { supabase } from '../lib/supabase'

const router = Router()

router.post('/', async (req, res) => {
  const { analysis, intent, tone, format, sessionId, userId } = req.body

  try {
    let responses = []

    if (hasLLM && openai) {
         const prompt = `基于以下对话分析：${JSON.stringify(analysis)}，生成 3 个不同的回复方案。
         用户的回复意图是：${intent}。
         期望的语气风格是：${tone}。
         回复的格式要求是：${format}。
         
         重要提示：
         1. 必须使用中文生成回复。
         2. 回复要高情商，符合心理学分析的建议。
         3. 如果分析中提到了对方等待时间过长或态度冷淡，回复中要适当体现出这种应对策略（如适当冷处理或主动破冰，取决于用户意图）。
         
         返回一个 JSON 对象，包含一个 "responses" 数组，数组中每个对象包含 "text"（具体的回复内容）和 "style"（该回复的风格特点描述）。`

         const completion = await openai.chat.completions.create({
            messages: [
                { role: "system", content: "你是一位精通人际沟通和心理学的高情商专家。请用中文生成回复。返回纯 JSON 格式。" }, 
                { role: "user", content: prompt }
            ],
            model: modelName,
            response_format: { type: "json_object" }
        });
        
        try {
            const parsed = JSON.parse(completion.choices[0].message.content || '{}');
            if (parsed.responses && Array.isArray(parsed.responses)) {
                responses = parsed.responses;
            } else {
                 // Fallback parsing if structure is slightly off
                 responses = [
                    { text: completion.choices[0].message.content || "Error generating", style: tone }
                 ]
            }
        } catch (e) {
             console.error("JSON Parse error in generate:", e);
             responses = [
                { text: completion.choices[0].message.content || "Error generating", style: tone }
            ]
        }
    } 
    
    if (responses.length === 0) {
        // Mock responses
        responses = [
            { text: `[${tone}] Hey, I wanted to talk about what happened. I understand your point of view and I'd like to explain mine...`, style: tone },
            { text: `[${tone}] Thank you for sharing your thoughts. I've taken some time to reflect and...`, style: tone },
            { text: `[${tone}] (Brief) Got it. Let's discuss this when we meet.`, style: tone }
        ]
    }

    // Save generated responses if we have a session
    if (sessionId && userId) {
        const toInsert = responses.map(r => ({
            session_id: sessionId,
            user_id: userId,
            response_text: r.text,
            style_type: r.style
        }))
        const { error } = await supabase.from('generated_responses').insert(toInsert)
        if (error) {
             console.error('Supabase save error in generate:', error)
        } else {
             console.log('Responses saved for session:', sessionId)
        }
    }

    res.json({ success: true, responses })
  } catch (error) {
    console.error('Generate error:', error)
    res.status(500).json({ success: false, error: 'Generation failed' })
  }
})

export default router
