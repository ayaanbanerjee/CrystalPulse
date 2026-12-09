import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    const { originalFeedback, outputQuality, attendance, teamwork, employeeName } = await req.json()

    const geminiKey = Deno.env.get('GEMINI_API_KEY')
    if (!geminiKey) throw new Error('GEMINI_API_KEY not configured')

    const prompt = `You are a professional HR assistant helping a manager write constructive monthly performance feedback.

Employee: ${employeeName}
Scores this month:
- Output Quality: ${outputQuality}/5
- Attendance: ${attendance}/5
- Teamwork: ${teamwork}/5

Manager's original feedback:
"${originalFeedback}"

Rewrite this feedback to be more specific, constructive, and professional. Keep the same meaning and tone. Do not invent achievements or facts not implied by the original. Return only the improved feedback text, no preamble.`

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${geminiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 400,
          },
        }),
      }
    )

    const result = await response.json()
    const parts = result.candidates?.[0]?.content?.parts ?? []
    const suggestion = parts.map((p) => p.text ?? '').join('').trim()

    return new Response(JSON.stringify({ suggestion }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
