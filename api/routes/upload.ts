import { Router } from 'express'
import multer from 'multer'
import { parse } from 'csv-parse/sync'
import fs from 'fs'
import path from 'path'
import { openai, hasLLM, modelName, visionClient, visionModelName } from '../lib/llm'

const router = Router()
// Increase limit for image uploads
    const upload = multer({ 
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
})

router.post('/', upload.array('files'), async (req, res) => {
  try {
    const files = req.files as Express.Multer.File[]
    
    if (!files || files.length === 0) {
      return res.status(400).json({ success: false, error: 'No files uploaded' })
    }

    let combinedContent = ''
    const processingLogs: any[] = []

    for (const file of files) {
        // With memory storage, file.buffer is available. file.path is undefined.
        const mimeType = file.mimetype
        const fileSize = file.size
        const logEntry: any = { 
            filename: file.originalname, 
            mimeType, 
            size: fileSize,
            status: 'pending',
            timestamp: new Date().toISOString()
        }

        // Backend file integrity check
        if (fileSize === 0) {
            return res.status(400).json({ success: false, error: `File "${file.originalname}" is empty or corrupted.` })
        }

        try {
            if (mimeType.startsWith('image/')) {
                // Handle Image with LLM Vision
                if (hasLLM) {
                    // Check if we have a valid vision client
                    if (!visionClient) {
                         throw new Error("Current LLM provider does not support image analysis. Please configure OPENAI_API_KEY or KIMI_API_KEY.")
                    }

                    const base64Image = file.buffer.toString('base64')
                    const dataUrl = `data:${mimeType};base64,${base64Image}`

                    // Use the configured vision model (gpt-4o or moonshot-v1-8k)
                    const visionModel = visionModelName
                    
                    logEntry.model = visionModel

                    const completion = await visionClient.chat.completions.create({
                        model: visionModel,
                        messages: [
                            {
                                role: "user",
                                content: [
                                    { 
                                        type: "image_url",
                                        image_url: {
                                            url: dataUrl,
                                            // Kimi might not support 'detail' param, or defaults to auto
                                            // OpenAI supports 'detail': 'high'
                                            // Safe to omit for generic compatibility or make conditional
                                            ...(visionModel.includes('gpt') ? { detail: "high" } : {})
                                        },
                                    },
                                    { type: "text", text: `分析这张聊天截图。
1. 识别“对方”（通常在左侧，白色/灰色气泡）和“我”（通常在右侧，绿色/蓝色气泡）。
2. 提取每条消息的确切内容。
3. 提取所有可见的时间戳（例如“10:00 AM”、“昨天”、“刚刚”）。如果消息之间有时间戳，请将其应用于后续消息，直到出现新的时间戳。
4. 严格按照以下格式输出：
[时间] 说话人: 内容
（例如：[10:00 AM] 对方: 你好）
（例如：[10:01 AM] 我: 嗨！）
如果某条消息没有可见时间，请根据上下文推断或标记为 [未知时间]。
忽略顶部的手机状态栏（电池、信号等）。
请直接输出内容，不要包含 Markdown 代码块标记。` },
                                ],
                            },
                        ],
                    });
                    
                    let content = completion.choices[0].message.content || ''
                    // Remove markdown code blocks if present
                    content = content.replace(/^```(json|text)?\n/g, '').replace(/```$/g, '')
                    
                    combinedContent += `\n--- Screenshot (${file.originalname}) ---\n`
                    combinedContent += content + '\n'
                    
                    logEntry.status = 'success'
                    logEntry.extractedContent = content
                } else {
                    combinedContent += `\n[Image: ${file.originalname} - OCR requires LLM configuration]\n`
                    logEntry.status = 'failed'
                    logEntry.error = 'No LLM configuration'
                }
            } else {
                // Handle Text/CSV
                const fileContent = file.buffer.toString('utf-8')
                
                if (mimeType === 'text/csv' || file.originalname.endsWith('.csv')) {
                    try {
                        const records = parse(fileContent, { columns: true, skip_empty_lines: true })
                        combinedContent += JSON.stringify(records, null, 2) + '\n'
                    } catch (e) {
                         combinedContent += fileContent + '\n'
                    }
                } else {
                    combinedContent += fileContent + '\n'
                }
                logEntry.status = 'success'
                logEntry.extractedContent = 'Text file content read'
            }
        } catch (err: any) {
            console.error(`Error processing file ${file.originalname}:`, err)
            
            // Improve error message for known issues
            let errorMessage = err.message || JSON.stringify(err)
            if (errorMessage.includes("unknown variant 'image_url'")) {
                errorMessage = "Current LLM provider does not support image input. Please use OpenAI or Kimi."
            }
            
            combinedContent += `\n[Error processing ${file.originalname}: ${errorMessage}]\n`
            logEntry.status = 'error'
            logEntry.error = errorMessage
        }
        processingLogs.push(logEntry)
    }
    // ... (rest remains same)
    // Save logs to a file (only in local dev)
    if (!process.env.VERCEL) {
        try {
            const logDir = path.join(process.cwd(), 'logs')
            if (!fs.existsSync(logDir)) {
                fs.mkdirSync(logDir)
            }
            const logFile = path.join(logDir, `ocr_log_${Date.now()}.json`)
            fs.writeFileSync(logFile, JSON.stringify(processingLogs, null, 2))
        } catch (e) {
            console.error('Failed to save log file:', e)
        }
    }

    res.json({ success: true, content: combinedContent, logs: processingLogs })
  } catch (error) {
    console.error('Upload error:', error)
    res.status(500).json({ success: false, error: 'Upload failed' })
  }
})

export default router
