import { supabase } from './supabase'

const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent'

async function callGemini(prompt, geminiKey) {
  const res = await fetch(`${GEMINI_URL}?key=${geminiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.4, maxOutputTokens: 400 },
    }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error?.message || 'Gemini request failed')
  return data.candidates?.[0]?.content?.parts?.[0]?.text ?? ''
}

export async function getAiFeedbackSuggestion({ originalFeedback, outputQuality, attendance, teamwork, employeeName }) {
  const geminiKey = import.meta.env.VITE_GEMINI_API_KEY

  // Try Edge Function first (production path)
  if (!geminiKey) {
    const { data, error } = await supabase.functions.invoke('ai-feedback', {
      body: { originalFeedback, outputQuality, attendance, teamwork, employeeName },
    })
    if (error) throw error
    return data.suggestion
  }

  // Direct Gemini call (development fallback when VITE_GEMINI_API_KEY is set)
  const prompt = `You are a professional HR assistant helping a manager write constructive monthly performance feedback.

Employee: ${employeeName}
Scores this month:
- Output Quality: ${outputQuality}/5
- Attendance: ${attendance}/5
- Teamwork: ${teamwork}/5

Manager's original feedback:
"${originalFeedback}"

Rewrite this feedback to be more specific, constructive, and professional. Keep the same meaning and tone. Do not invent achievements or facts not implied by the original. Return only the improved feedback text, no preamble.`

  return await callGemini(prompt, geminiKey)
}

export async function getAiPerformanceSummary({ reviews, employeeName }) {
  const geminiKey = import.meta.env.VITE_GEMINI_API_KEY

  // Try Edge Function first (production path)
  if (!geminiKey) {
    const { data, error } = await supabase.functions.invoke('ai-summary', {
      body: { reviews, employeeName },
    })
    if (error) throw error
    return data.summary
  }

  // Direct Gemini call (development fallback when VITE_GEMINI_API_KEY is set)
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

  const raw = await callGemini(prompt, geminiKey)
  return JSON.parse(raw.replace(/```json|```/g, '').trim())
}
