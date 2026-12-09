import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    const { reviews, employeeName } = await req.json()

    const geminiKey = Deno.env.get('GEMINI_API_KEY')
    if (!geminiKey) throw new Error('GEMINI_API_KEY not configured')

    const reviewText = reviews.map((r) => {
      const avg = ((r.output_quality + r.attendance + r.teamwork) / 3).toFixed(1)
      return `Month: ${r.review_month}
  Output Quality: ${r.output_quality}/5, Attendance: ${r.attendance}/5, Teamwork: ${r.teamwork}/5
  Average: ${avg}/5
  Manager feedback: "${r.comment}"`
    }).join('\n\n')

    const prompt = `You are an HR analytics assistant. Analyze the following performance review data for ${employeeName} and provide a concise summary.

${reviewText}

Provide a JSON response with exactly these fields:
{
  "trend": "one sentence describing the overall performance trend",
  "strengths": ["strength 1", "strength 2"],
  "improvements": ["area 1", "area 2"],
  "suggestions": ["actionable suggestion 1", "actionable suggestion 2"]
}

Base your analysis only on the data provided. Return valid JSON only, no markdown.`

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${geminiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 500,
          },
        }),
      }
    )

    const result = await response.json()
    const parts = result.candidates?.[0]?.content?.parts ?? []
    const raw = parts.map((p) => p.text ?? '').join('').trim() || '{}'
    const summary = JSON.parse(raw.replace(/```json|```/g, '').trim())

    return new Response(JSON.stringify({ summary }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
