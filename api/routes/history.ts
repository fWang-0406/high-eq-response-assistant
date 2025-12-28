import { Router } from 'express'
import { supabase } from '../lib/supabase'

const router = Router()

router.get('/', async (req, res) => {
  const { userId } = req.query

  if (!userId) {
    return res.status(400).json({ success: false, error: 'User ID is required' })
  }

  try {
    const { data, error } = await supabase
        .from('analysis_sessions')
        .select(`
            *,
            generated_responses (*)
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

    if (error) throw error

    res.json({ success: true, history: data })
  } catch (error) {
    console.error('History error:', error)
    res.status(500).json({ success: false, error: 'Fetch history failed' })
  }
})

export default router
