import { Router } from 'express'
import { openai, anthropic, hasLLM, modelName } from '../lib/llm'
import { supabase } from '../lib/supabase'

const router = Router()

router.post('/', async (req, res) => {
  const { content, relationship, userId } = req.body

  if (!content) {
    return res.status(400).json({ success: false, error: 'Content is required' })
  }

  try {
    let analysisResult

    if (hasLLM) {
        // Prompt for analysis, instructing the model to detect language and respond in the same language
        const prompt = `分析以下对话的情境和心理状态。请务必使用中文进行分析。
        
        对话内容（请特别注意时间间隔，如果一方长时间未回复或回复简短，请在心理分析中指出）：
        ${content.substring(0, 3000)}
        
        关系背景：
        ${JSON.stringify(relationship)}
        
        请输出 JSON 格式，包含两个字段：
        "context" (情境分析，包含对时间线和互动频率的观察) 
        "psychology" (心理分析，解读对方的真实态度和潜在意图)`
        
        if (openai) {
            const completion = await openai.chat.completions.create({
                messages: [
                    { role: "system", content: "你是一位精通人际沟通和心理学的高情商专家。请用中文进行深度分析，特别关注对话的时间线索（如回复延迟）和互动平衡。返回纯 JSON 格式。" }, 
                    { role: "user", content: prompt }
                ],
                model: modelName,
                response_format: { type: "json_object" }
            });
            
            try {
                const parsedContent = JSON.parse(completion.choices[0].message.content || '{}');
                analysisResult = {
                    context: parsedContent.context || completion.choices[0].message.content,
                    psychology: parsedContent.psychology || "Analysis included in context."
                }
            } catch (e) {
                // Fallback if JSON parsing fails
                 analysisResult = {
                    context: completion.choices[0].message.content,
                    psychology: "See context."
                }
            }

        } else if (anthropic) {
            // Anthropic logic
             analysisResult = {
                context: "Analysis from Claude...",
                psychology: "Psychology from Claude..."
            }
        }
    } 
    
    // Fallback or if no LLM configured
    if (!analysisResult) {
        analysisResult = {
            context: "This appears to be a conversation where one party is seeking clarification on a sensitive topic. The setting seems informal.",
            psychology: "The counterparty seems defensive but open to explanation. They value transparency."
        }
    }

    // Save to database if userId is provided
    let sessionId = null
    if (userId) {
        const { data, error } = await supabase.from('analysis_sessions').insert({
            user_id: userId,
            content: content.substring(0, 5000), // Ensure it fits
            relationship_type: relationship?.type || 'unknown',
            intimacy_level: relationship?.intimacy || 'unknown',
            analysis_result: analysisResult
        }).select().single()
        
        if (error) {
            console.error('Supabase save error in analyze:', error)
            console.error('Failed payload:', { userId, relationship })
        } else {
            sessionId = data.id
            console.log('Session saved:', sessionId)
        }
    }

    res.json({ success: true, analysis: analysisResult, sessionId })
  } catch (error) {
    console.error('Analysis error:', error)
    res.status(500).json({ success: false, error: 'Analysis failed' })
  }
})

export default router
