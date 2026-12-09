import { supabase } from './supabase'

export function avgScore(review) {
  return (review.output_quality + review.attendance + review.teamwork) / 3
}

export async function fetchReviewsForEmployee(employeeId) {
  const { data, error } = await supabase
    .from('reviews')
    .select('*, manager:manager_id(name)')
    .eq('employee_id', employeeId)
    .order('review_month', { ascending: false })
  if (error) throw error
  return data
}

export async function fetchAllReviewsThisMonth(monthDate) {
  const monthStr = toMonthString(monthDate)
  const { data, error } = await supabase
    .from('reviews')
    .select('employee_id')
    .eq('review_month', monthStr)
  if (error) throw error
  return data
}

export async function checkDuplicateReview(employeeId, monthDate) {
  const { data, error } = await supabase
    .from('reviews')
    .select('id')
    .eq('employee_id', employeeId)
    .eq('review_month', toMonthString(monthDate))
    .maybeSingle()
  if (error) throw error
  return !!data
}

export async function submitReview({ employeeId, managerId, monthDate, outputQuality, attendance, teamwork, comment }) {
  const { data, error } = await supabase
    .from('reviews')
    .insert({
      employee_id: employeeId,
      manager_id: managerId,
      review_month: toMonthString(monthDate),
      output_quality: outputQuality,
      attendance,
      teamwork,
      comment,
    })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function fetchDashboardStats(allEmployeeIds, monthDate) {
  const monthStr = toMonthString(monthDate)
  const { data: reviewsThisMonth, error } = await supabase
    .from('reviews')
    .select('employee_id, output_quality, attendance, teamwork')
    .eq('review_month', monthStr)
  if (error) throw error

  const reviewedIds = new Set(reviewsThisMonth.map((r) => r.employee_id))
  const totalEmployees = allEmployeeIds.length
  const reviewedCount = reviewedIds.size
  const pendingCount = totalEmployees - reviewedCount

  const avgPerformance = reviewsThisMonth.length
    ? reviewsThisMonth.reduce((sum, r) => sum + avgScore(r), 0) / reviewsThisMonth.length
    : 0

  return { totalEmployees, reviewedCount, pendingCount, avgPerformance }
}

export async function fetchRecentSubmissions(managerId) {
  const { data, error } = await supabase
    .from('reviews')
    .select('*, employee:employee_id(name)')
    .eq('manager_id', managerId)
    .order('created_at', { ascending: false })
    .limit(5)
  if (error) throw error
  return data
}

export async function fetchLastThreeMonthsReviews(employeeId) {
  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .eq('employee_id', employeeId)
    .order('review_month', { ascending: false })
    .limit(3)
  if (error) throw error
  return data
}

export function toMonthString(date) {
  const d = date instanceof Date ? date : new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`
}

export function formatMonth(dateStr) {
  return new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' }).format(new Date(dateStr))
}
