import { useState, useEffect } from 'react'
import { fetchReviewsForEmployee, fetchLastThreeMonthsReviews, avgScore, formatMonth } from '../../services/reviewService'
import { getAiPerformanceSummary } from '../../services/aiService'

export default function EmployeeDashboard({ currentUser, onSignOut }) {
  const name = currentUser.name
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // AI state
  const [aiSummary, setAiSummary] = useState(null)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState('')

  useEffect(() => {
    fetchReviewsForEmployee(currentUser.id)
      .then(setReviews)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [currentUser.id])

  const handleAiSummary = async () => {
    setAiLoading(true); setAiError(''); setAiSummary(null)
    try {
      const last3 = await fetchLastThreeMonthsReviews(currentUser.id)
      if (!last3.length) { setAiError('No review data available for analysis.'); return }
      const summary = await getAiPerformanceSummary({ reviews: last3, employeeName: name })
      setAiSummary(summary)
    } catch { setAiError('AI insights are temporarily unavailable.') }
    finally { setAiLoading(false) }
  }

  const avgPerformance = reviews.length
    ? (reviews.reduce((sum, r) => sum + avgScore(r), 0) / reviews.length).toFixed(1)
    : null

  const latestScore = reviews.length ? avgScore(reviews[0]).toFixed(1) : null

  const trend = reviews.length >= 2
    ? avgScore(reviews[0]) >= avgScore(reviews[1]) ? '↑ Improving' : '↓ Declining'
    : reviews.length === 1 ? '— First review' : null

  // Chart: last 6 months
  const chartData = [...reviews].reverse().slice(-6)
  const maxScore = 5

  if (loading) return (
    <main className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <a className="brand-lockup dashboard-brand" href="#home" aria-label="CrystalPulse home">
          <span className="brand-mark"><span /><span /><span /><span /></span>
          <span>crystal<span className="brand-light">pulse</span></span>
        </a>
      </aside>
      <section className="dashboard-main"><div className="cp-loading-state">Loading your workspace…</div></section>
    </main>
  )

  return (
    <main className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <a className="brand-lockup dashboard-brand" href="#home" aria-label="CrystalPulse home">
          <span className="brand-mark"><span /><span /><span /><span /></span>
          <span>crystal<span className="brand-light">pulse</span></span>
        </a>
        <div className="dashboard-workspace"><span className="workspace-avatar">E</span><span><strong>Employee workspace</strong><small>CrystalPulse team</small></span></div>
        <nav className="dashboard-nav" aria-label="Main navigation">
          <a className="active" href="#dashboard"><span>▦</span> Overview</a>
          <a href="#projects"><span>◇</span> Projects</a>
          <a href="#activity"><span>↗</span> Activity</a>
        </nav>
        <button className="dashboard-signout" type="button" onClick={onSignOut}><span>↪</span> Sign out</button>
      </aside>

      <section className="dashboard-main">
        <header className="dashboard-topbar">
          <span className="dashboard-breadcrumb">Workspace <span>/</span> Overview</span>
          <button className="profile-button" type="button" onClick={onSignOut}>
            <span>{name.split(' ').map((p) => p[0]).join('')}</span>{name}<small>⌄</small>
          </button>
        </header>

        <div className="dashboard-content">
          {error && <p className="cp-error-banner" role="alert">{error}</p>}

          <div className="dashboard-welcome">
            <div>
              <p className="dashboard-kicker">YOUR WORKSPACE</p>
              <h1>Good morning, {name.split(' ')[0]} <span>✦</span></h1>
              <p>Here's your performance overview.</p>
            </div>
            <button className="date-chip" type="button">Today <span>⌄</span></button>
          </div>

          <div className="dashboard-stats">
            <article className="stat-card"><span className="stat-icon green">◇</span><span className="stat-label">Avg performance</span><strong>{avgPerformance ?? '—'}</strong><small>/ 5 overall</small></article>
            <article className="stat-card"><span className="stat-icon blue">✓</span><span className="stat-label">Total reviews</span><strong>{reviews.length}</strong><small>From your manager</small></article>
            <article className="stat-card"><span className="stat-icon amber">◷</span><span className="stat-label">Latest score</span><strong>{latestScore ?? '—'}</strong><small>/ 5 this month</small></article>
            <article className="stat-card"><span className="stat-icon violet">♧</span><span className="stat-label">Trend</span><strong style={{ fontSize: '14px' }}>{trend ?? '—'}</strong><small>vs previous month</small></article>
          </div>

          {/* Performance Chart */}
          {chartData.length > 0 && (
            <section className="dashboard-card cp-chart-card">
              <div className="card-heading"><div><h2>Performance chart</h2><p>Monthly scores across all dimensions.</p></div></div>
              <div className="cp-chart">
                {chartData.map((r) => (
                  <div className="cp-chart-col" key={r.id}>
                    <div className="cp-chart-bars">
                      <div className="cp-bar cp-bar-oq" style={{ height: `${(r.output_quality / maxScore) * 100}%` }} title={`Output Quality: ${r.output_quality}`} />
                      <div className="cp-bar cp-bar-att" style={{ height: `${(r.attendance / maxScore) * 100}%` }} title={`Attendance: ${r.attendance}`} />
                      <div className="cp-bar cp-bar-tw" style={{ height: `${(r.teamwork / maxScore) * 100}%` }} title={`Teamwork: ${r.teamwork}`} />
                    </div>
                    <span className="cp-chart-label">{new Intl.DateTimeFormat('en', { month: 'short' }).format(new Date(r.review_month))}</span>
                  </div>
                ))}
              </div>
              <div className="cp-chart-legend">
                <span><i className="cp-legend-dot cp-bar-oq" />Output Quality</span>
                <span><i className="cp-legend-dot cp-bar-att" />Attendance</span>
                <span><i className="cp-legend-dot cp-bar-tw" />Teamwork</span>
              </div>
            </section>
          )}

          {/* AI Insights */}
          <section className="dashboard-card cp-ai-insights-card">
            <div className="card-heading">
              <div><h2>AI performance insights</h2><p>Powered by Gemini — based on your last 3 reviews.</p></div>
              <button className="cp-ai-btn" onClick={handleAiSummary} disabled={aiLoading || !reviews.length}>
                <span>✦</span> {aiLoading ? 'Analysing…' : 'Generate insights'}
              </button>
            </div>
            {aiError && <p className="review-error">{aiError}</p>}
            {aiSummary && (
              <div className="cp-ai-summary">
                <p className="cp-ai-trend">{aiSummary.trend}</p>
                <div className="cp-ai-grid">
                  <div>
                    <p className="cp-ai-section-label">Strengths</p>
                    <ul>{aiSummary.strengths?.map((s, i) => <li key={i}>{s}</li>)}</ul>
                  </div>
                  <div>
                    <p className="cp-ai-section-label">Areas to improve</p>
                    <ul>{aiSummary.improvements?.map((s, i) => <li key={i}>{s}</li>)}</ul>
                  </div>
                  <div>
                    <p className="cp-ai-section-label">Suggestions</p>
                    <ul>{aiSummary.suggestions?.map((s, i) => <li key={i}>{s}</li>)}</ul>
                  </div>
                </div>
              </div>
            )}
            {!aiSummary && !aiLoading && !aiError && (
              <p className="empty-reviews">Click "Generate insights" to analyse your recent performance.</p>
            )}
          </section>

          {/* Review Timeline */}
          <section className="dashboard-card employee-timeline-card">
            <div className="card-heading">
              <div><h2>Monthly score history</h2><p>Your scores and written feedback from your manager.</p></div>
              <span className="review-count">{reviews.length} reviews</span>
            </div>
            {reviews.length ? (
              <div className="review-timeline">
                {reviews.map((review, index) => {
                  const average = avgScore(review)
                  const monthChanged = index === 0 || formatMonth(reviews[index - 1].review_month) !== formatMonth(review.review_month)
                  return (
                    <div className="timeline-entry" key={review.id}>
                      <span className="timeline-marker" />
                      {monthChanged && <h3 className="timeline-month-divider">{formatMonth(review.review_month)}</h3>}
                      <article className="timeline-review">
                        <header>
                          <div>
                            <h3>{formatMonth(review.review_month)} review</h3>
                            <p>Submitted by {review.manager?.name ?? 'Manager'} · {new Date(review.created_at).toLocaleDateString('en', { month: 'short', day: 'numeric' })}</p>
                          </div>
                          <span className="average-score"><strong>{average.toFixed(1)}</strong><small>/ 5</small></span>
                        </header>
                        <div className="dimension-scores">
                          <div><span>Output Quality</span><strong>{review.output_quality} <small>/ 5</small></strong></div>
                          <div><span>Attendance</span><strong>{review.attendance} <small>/ 5</small></strong></div>
                          <div><span>Teamwork</span><strong>{review.teamwork} <small>/ 5</small></strong></div>
                        </div>
                        <blockquote>{review.comment}</blockquote>
                      </article>
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="empty-reviews">Your review history will appear here once a manager submits feedback.</p>
            )}
          </section>

          <div className="dashboard-lower">
            <section className="dashboard-card project-card">
              <div className="card-heading"><div><h2>Recent projects</h2><p>Keep your work moving forward.</p></div><a href="#projects">View all <span>→</span></a></div>
              <div className="project-row"><span className="project-symbol project-green">✳</span><div className="project-info"><strong>Brand refresh</strong><small>Design · Updated 2 hours ago</small></div><span className="project-progress"><i style={{ width: '72%' }} /></span><b>72%</b></div>
              <div className="project-row"><span className="project-symbol project-blue">◈</span><div className="project-info"><strong>Q4 product launch</strong><small>Product · Updated yesterday</small></div><span className="project-progress"><i style={{ width: '48%' }} /></span><b>48%</b></div>
              <div className="project-row"><span className="project-symbol project-amber">✦</span><div className="project-info"><strong>Customer insights</strong><small>Research · Updated Oct 18</small></div><span className="project-progress"><i style={{ width: '89%' }} /></span><b>89%</b></div>
            </section>
            <section className="dashboard-card activity-card">
              <div className="card-heading"><div><h2>Upcoming</h2><p>Your next priorities.</p></div><a href="#activity">See all <span>→</span></a></div>
              <div className="upcoming-item"><span className="upcoming-date"><b>24</b><small>OCT</small></span><span><strong>Design review</strong><small>10:30 AM · Meeting room</small></span><i className="upcoming-dot" /></div>
              <div className="upcoming-item"><span className="upcoming-date"><b>25</b><small>OCT</small></span><span><strong>Share launch brief</strong><small>Due tomorrow · Product</small></span><i className="upcoming-dot blue-dot" /></div>
              <div className="upcoming-item"><span className="upcoming-date"><b>28</b><small>OCT</small></span><span><strong>Weekly team sync</strong><small>Monday · 9:00 AM</small></span><i className="upcoming-dot amber-dot" /></div>
            </section>
          </div>

          <footer className="dashboard-footer">A clear view of everything that moves you forward.</footer>
        </div>
      </section>
    </main>
  )
}
