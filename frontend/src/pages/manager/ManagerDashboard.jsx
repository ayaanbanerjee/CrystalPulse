import { useState, useEffect, useCallback } from 'react'
import Icon from '../../components/shared/Icon'
import { fetchAllEmployees } from '../../services/employeeService'
import {
  fetchDashboardStats, fetchRecentSubmissions, fetchAllReviewsThisMonth,
  checkDuplicateReview, submitReview, fetchReviewsForEmployee,
  avgScore, toMonthString, formatMonth,
} from '../../services/reviewService'
import { getAiFeedbackSuggestion } from '../../services/aiService'

const TABS = { overview: 'Overview', employees: 'Employees', review: 'Review', pending: 'Pending' }

export default function ManagerDashboard({ currentUser, onSignOut }) {
  const name = currentUser.name
  const [tab, setTab] = useState('overview')
  const [employees, setEmployees] = useState([])
  const [stats, setStats] = useState({ totalEmployees: 0, reviewedCount: 0, pendingCount: 0, avgPerformance: 0 })
  const [recentSubmissions, setRecentSubmissions] = useState([])
  const [reviewedIds, setReviewedIds] = useState(new Set())
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date(); return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Employee table state
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [sortBy, setSortBy] = useState('name')
  const [selectedEmployee, setSelectedEmployee] = useState(null)
  const [employeeHistory, setEmployeeHistory] = useState([])
  const [historyLoading, setHistoryLoading] = useState(false)

  // Review form state
  const [reviewEmployee, setReviewEmployee] = useState('')
  const [outputQuality, setOutputQuality] = useState(0)
  const [attendance, setAttendance] = useState(0)
  const [teamwork, setTeamwork] = useState(0)
  const [comment, setComment] = useState('')
  const [reviewError, setReviewError] = useState('')
  const [reviewSuccess, setReviewSuccess] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // AI state
  const [aiLoading, setAiLoading] = useState(false)
  const [aiSuggestion, setAiSuggestion] = useState('')
  const [aiError, setAiError] = useState('')

  const monthDate = new Date(`${selectedMonth}-01`)

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [emps, reviewed, recent] = await Promise.all([
        fetchAllEmployees(),
        fetchAllReviewsThisMonth(monthDate),
        fetchRecentSubmissions(currentUser.id),
      ])
      const ids = new Set(reviewed.map((r) => r.employee_id))
      setEmployees(emps)
      setReviewedIds(ids)
      setRecentSubmissions(recent)
      setStats(await fetchDashboardStats(emps.map((e) => e.id), monthDate))
      if (!reviewEmployee && emps.length) setReviewEmployee(emps[0].id)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [selectedMonth, currentUser.id])

  useEffect(() => { loadData() }, [loadData])

  const handleViewHistory = async (emp) => {
    setSelectedEmployee(emp)
    setHistoryLoading(true)
    try {
      const history = await fetchReviewsForEmployee(emp.id)
      setEmployeeHistory(history)
    } catch { setEmployeeHistory([]) }
    finally { setHistoryLoading(false) }
  }

  const handleAiAssist = async () => {
    if (!comment.trim()) { setAiError('Enter some feedback first.'); return }
    const emp = employees.find((e) => e.id === reviewEmployee)
    setAiLoading(true); setAiError(''); setAiSuggestion('')
    try {
      const suggestion = await getAiFeedbackSuggestion({
        originalFeedback: comment, outputQuality, attendance, teamwork,
        employeeName: emp?.name ?? 'the employee',
      })
      setAiSuggestion(suggestion)
    } catch { setAiError('AI assistant is unavailable. You can still submit your feedback.') }
    finally { setAiLoading(false) }
  }

  const handleSubmitReview = async (e) => {
    e.preventDefault()
    setReviewError(''); setReviewSuccess('')
    if (!outputQuality || !attendance || !teamwork) { setReviewError('All three scores are required.'); return }
    if (!comment.trim()) { setReviewError('Written feedback is required.'); return }

    setSubmitting(true)
    try {
      const isDuplicate = await checkDuplicateReview(reviewEmployee, monthDate)
      if (isDuplicate) { setReviewError('A review for this employee and month already exists.'); return }
      await submitReview({
        employeeId: reviewEmployee, managerId: currentUser.id,
        monthDate, outputQuality, attendance, teamwork,
        comment: aiSuggestion || comment,
      })
      setOutputQuality(0); setAttendance(0); setTeamwork(0)
      setComment(''); setAiSuggestion(''); setAiError('')
      setReviewSuccess('Review submitted successfully.')
      await loadData()
    } catch (err) {
      setReviewError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  // Filtered + sorted employee list
  const filteredEmployees = employees
    .filter((e) => {
      const q = search.toLowerCase()
      const matchSearch = !q || e.name.toLowerCase().includes(q) || e.email.toLowerCase().includes(q)
      const matchFilter = filterStatus === 'all' || (filterStatus === 'reviewed' ? reviewedIds.has(e.id) : !reviewedIds.has(e.id))
      return matchSearch && matchFilter
    })
    .sort((a, b) => sortBy === 'name' ? a.name.localeCompare(b.name) : 0)

  const pendingEmployees = employees.filter((e) => !reviewedIds.has(e.id))

  if (loading) return (
    <main className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <a className="brand-lockup dashboard-brand" href="#home" aria-label="CrystalPulse home">
          <span className="brand-mark"><span /><span /><span /><span /></span>
          <span>crystal<span className="brand-light">pulse</span></span>
        </a>
      </aside>
      <section className="dashboard-main"><div className="cp-loading-state">Loading workspace…</div></section>
    </main>
  )

  return (
    <main className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <a className="brand-lockup dashboard-brand" href="#home" aria-label="CrystalPulse home">
          <span className="brand-mark"><span /><span /><span /><span /></span>
          <span>crystal<span className="brand-light">pulse</span></span>
        </a>
        <div className="dashboard-workspace">
          <span className="workspace-avatar">M</span>
          <span><strong>Manager workspace</strong><small>CrystalPulse team</small></span>
        </div>
        <nav className="dashboard-nav" aria-label="Main navigation">
          <a className={tab === 'overview' ? 'active' : ''} href="#" onClick={(e) => { e.preventDefault(); setTab('overview') }}><span>▦</span> Overview</a>
          <a className={tab === 'employees' ? 'active' : ''} href="#" onClick={(e) => { e.preventDefault(); setTab('employees') }}><span>◇</span> Employees</a>
          <a className={tab === 'review' ? 'active' : ''} href="#" onClick={(e) => { e.preventDefault(); setTab('review') }}><span>✎</span> Write Review</a>
          <a className={tab === 'pending' ? 'active' : ''} href="#" onClick={(e) => { e.preventDefault(); setTab('pending') }}>
            <span>◷</span> Pending {pendingEmployees.length > 0 && <span className="cp-nav-badge">{pendingEmployees.length}</span>}
          </a>
        </nav>
        <button className="dashboard-signout" type="button" onClick={onSignOut}><span>↪</span> Sign out</button>
      </aside>

      <section className="dashboard-main">
        <header className="dashboard-topbar">
          <span className="dashboard-breadcrumb">Workspace <span>/</span> {TABS[tab]}</span>
          <button className="profile-button" type="button" onClick={onSignOut}>
            <span>{name.split(' ').map((p) => p[0]).join('')}</span>{name}<small>⌄</small>
          </button>
        </header>

        <div className="dashboard-content">
          {error && <p className="cp-error-banner" role="alert">{error}</p>}

          {/* ── OVERVIEW TAB ── */}
          {tab === 'overview' && (
            <>
              <div className="dashboard-welcome">
                <div>
                  <p className="dashboard-kicker">MANAGER OVERVIEW</p>
                  <h1>Good morning, {name.split(' ')[0]} <span>✦</span></h1>
                  <p>Here's what's happening across your work today.</p>
                </div>
                <input type="month" className="date-chip cp-month-input" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} />
              </div>

              <div className="dashboard-stats">
                <article className="stat-card"><span className="stat-icon green">◇</span><span className="stat-label">Total employees</span><strong>{stats.totalEmployees}</strong><small>On your team</small></article>
                <article className="stat-card"><span className="stat-icon blue">✓</span><span className="stat-label">Reviewed this month</span><strong>{stats.reviewedCount}</strong><small>of {stats.totalEmployees}</small></article>
                <article className="stat-card"><span className="stat-icon amber">◷</span><span className="stat-label">Pending reviews</span><strong>{stats.pendingCount}</strong><small>Need attention</small></article>
                <article className="stat-card"><span className="stat-icon violet">♧</span><span className="stat-label">Avg performance</span><strong>{stats.avgPerformance ? stats.avgPerformance.toFixed(1) : '—'}</strong><small>/ 5 this month</small></article>
              </div>

              <div className="review-layout">
                <section className="dashboard-card">
                  <div className="card-heading"><div><h2>Recent submissions</h2><p>Reviews submitted this month.</p></div><span className="review-count">{recentSubmissions.length}</span></div>
                  {recentSubmissions.length ? recentSubmissions.map((r) => {
                    const avg = avgScore(r)
                    return (
                      <article className="manager-review-item" key={r.id}>
                        <div><strong>{r.employee?.name}</strong><small>{formatMonth(r.review_month)} · Avg {avg.toFixed(1)}/5</small></div>
                        <span className="review-mini-score">{avg.toFixed(1)}</span>
                      </article>
                    )
                  }) : <p className="empty-reviews">No reviews submitted yet this month.</p>}
                </section>

                <section className="dashboard-card">
                  <div className="card-heading"><div><h2>Pending this month</h2><p>Employees awaiting review.</p></div><span className="review-count">{pendingEmployees.length}</span></div>
                  {pendingEmployees.slice(0, 5).map((e) => (
                    <article className="manager-review-item" key={e.id}>
                      <div><strong>{e.name}</strong><small>{e.email}</small></div>
                      <button className="cp-action-btn" onClick={() => { setReviewEmployee(e.id); setTab('review') }}>Review →</button>
                    </article>
                  ))}
                  {pendingEmployees.length === 0 && <p className="empty-reviews">All employees reviewed this month. ✓</p>}
                </section>
              </div>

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
            </>
          )}

          {/* ── EMPLOYEES TAB ── */}
          {tab === 'employees' && (
            <>
              <div className="dashboard-welcome">
                <div><p className="dashboard-kicker">TEAM MANAGEMENT</p><h1>All Employees <span>✦</span></h1></div>
              </div>

              {selectedEmployee ? (
                <section className="dashboard-card">
                  <div className="card-heading">
                    <div><h2>{selectedEmployee.name}</h2><p>{selectedEmployee.email}</p></div>
                    <button className="cp-action-btn" onClick={() => setSelectedEmployee(null)}>← Back</button>
                  </div>
                  {historyLoading ? <p className="cp-loading-inline">Loading history…</p> : (
                    employeeHistory.length ? (
                      <div className="review-timeline">
                        {employeeHistory.map((r) => {
                          const avg = avgScore(r)
                          return (
                            <div className="timeline-entry" key={r.id}>
                              <span className="timeline-marker" />
                              <article className="timeline-review">
                                <header>
                                  <div><h3>{formatMonth(r.review_month)}</h3><p>Avg {avg.toFixed(1)}/5</p></div>
                                  <span className="average-score"><strong>{avg.toFixed(1)}</strong><small>/ 5</small></span>
                                </header>
                                <div className="dimension-scores">
                                  <div><span>Output Quality</span><strong>{r.output_quality} <small>/ 5</small></strong></div>
                                  <div><span>Attendance</span><strong>{r.attendance} <small>/ 5</small></strong></div>
                                  <div><span>Teamwork</span><strong>{r.teamwork} <small>/ 5</small></strong></div>
                                </div>
                                <blockquote>{r.comment}</blockquote>
                              </article>
                            </div>
                          )
                        })}
                      </div>
                    ) : <p className="empty-reviews">No reviews submitted for this employee yet.</p>
                  )}
                </section>
              ) : (
                <section className="dashboard-card">
                  <div className="cp-table-controls">
                    <div className="input-wrap cp-search-wrap"><Icon name="mail" size={16} /><input placeholder="Search by name or email…" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
                    <select className="review-select cp-filter-select" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                      <option value="all">All employees</option>
                      <option value="reviewed">Reviewed</option>
                      <option value="pending">Pending</option>
                    </select>
                    <select className="review-select cp-filter-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                      <option value="name">Sort: Name</option>
                    </select>
                  </div>

                  <table className="cp-emp-table">
                    <thead>
                      <tr><th>Name</th><th>Email</th><th>Status</th><th>Action</th></tr>
                    </thead>
                    <tbody>
                      {filteredEmployees.map((e) => (
                        <tr key={e.id}>
                          <td><strong>{e.name}</strong></td>
                          <td className="cp-emp-email">{e.email}</td>
                          <td>
                            <span className={`cp-status-badge ${reviewedIds.has(e.id) ? 'cp-status-reviewed' : 'cp-status-pending'}`}>
                              {reviewedIds.has(e.id) ? 'Reviewed' : 'Pending'}
                            </span>
                          </td>
                          <td>
                            <button className="cp-action-btn" onClick={() => handleViewHistory(e)}>History</button>
                            {!reviewedIds.has(e.id) && (
                              <button className="cp-action-btn cp-action-primary" onClick={() => { setReviewEmployee(e.id); setTab('review') }}>Review</button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filteredEmployees.length === 0 && <p className="empty-reviews">No employees match your search.</p>}
                </section>
              )}
            </>
          )}

          {/* ── REVIEW FORM TAB ── */}
          {tab === 'review' && (
            <>
              <div className="dashboard-welcome">
                <div><p className="dashboard-kicker">MONTHLY REVIEW</p><h1>Write a Review <span>✦</span></h1></div>
                <input type="month" className="date-chip cp-month-input" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} />
              </div>

              <div className="review-layout">
                <section className="dashboard-card review-form-card">
                  <div className="card-heading">
                    <div><h2>Write a monthly review</h2><p>Score each dimension from 1 to 5, then add written feedback.</p></div>
                    <span className="review-cycle-tag">MONTHLY</span>
                  </div>
                  <form onSubmit={handleSubmitReview} style={{ display: 'grid', gap: '9px' }}>
                    <label className="review-label" htmlFor="review-employee">Employee</label>
                    <select id="review-employee" className="review-select" value={reviewEmployee} onChange={(e) => { setReviewEmployee(e.target.value); setReviewSuccess(''); setReviewError('') }}>
                      {employees.map((e) => <option key={e.id} value={e.id}>{e.name}{reviewedIds.has(e.id) ? ' ✓' : ''}</option>)}
                    </select>

                    <div className="review-scores">
                      {[['Output Quality', outputQuality, setOutputQuality], ['Attendance', attendance, setAttendance], ['Teamwork', teamwork, setTeamwork]].map(([label, val, setter]) => (
                        <fieldset className="score-field" key={label}>
                          <legend>{label}</legend>
                          <div className="score-options" role="group" aria-label={`${label} score`}>
                            {[1, 2, 3, 4, 5].map((s) => (
                              <button key={s} type="button" className={`score-button ${val === s ? 'chosen' : ''}`} aria-pressed={val === s} onClick={() => setter(s)}>{s}</button>
                            ))}
                          </div>
                        </fieldset>
                      ))}
                    </div>

                    <label className="review-label" htmlFor="review-comment">Written feedback</label>
                    <textarea id="review-comment" className="review-comment" value={comment} onChange={(e) => { setComment(e.target.value); setAiSuggestion('') }} placeholder="Share an observation, recognize progress, or suggest a next step…" rows={4} />

                    <div className="cp-ai-row">
                      <button type="button" className="cp-ai-btn" onClick={handleAiAssist} disabled={aiLoading}>
                        <span>✦</span> {aiLoading ? 'Generating…' : 'AI feedback assistant'}
                      </button>
                      {aiError && <p className="review-error">{aiError}</p>}
                    </div>

                    {aiSuggestion && (
                      <div className="cp-ai-suggestion">
                        <p className="cp-ai-suggestion-label">AI suggestion — edit or accept:</p>
                        <textarea className="review-comment" value={aiSuggestion} onChange={(e) => setAiSuggestion(e.target.value)} rows={4} />
                        <div className="cp-ai-actions">
                          <button type="button" className="cp-action-btn cp-action-primary" onClick={() => { setComment(aiSuggestion); setAiSuggestion('') }}>Accept suggestion</button>
                          <button type="button" className="cp-action-btn" onClick={() => setAiSuggestion('')}>Dismiss</button>
                        </div>
                      </div>
                    )}

                    {reviewError && <p className="review-error" role="alert">{reviewError}</p>}
                    {reviewSuccess && <p className="review-success" role="status">{reviewSuccess}</p>}
                    <button className="review-submit" type="submit" disabled={submitting}>
                      {submitting ? 'Submitting…' : 'Submit review'} <span>→</span>
                    </button>
                  </form>
                </section>

                <section className="dashboard-card manager-history-card">
                  <div className="card-heading"><div><h2>Recent submissions</h2><p>Your latest reviews.</p></div><span className="review-count">{recentSubmissions.length}</span></div>
                  {recentSubmissions.map((r) => {
                    const avg = avgScore(r)
                    return (
                      <article className="manager-review-item" key={r.id}>
                        <div><strong>{r.employee?.name}</strong><small>{formatMonth(r.review_month)} · Avg {avg.toFixed(1)}/5</small></div>
                        <span className="review-mini-score">{avg.toFixed(1)}</span>
                      </article>
                    )
                  })}
                  {!recentSubmissions.length && <p className="empty-reviews">No reviews yet.</p>}
                </section>
              </div>
            </>
          )}

          {/* ── PENDING TAB ── */}
          {tab === 'pending' && (
            <>
              <div className="dashboard-welcome">
                <div><p className="dashboard-kicker">PENDING REVIEWS</p><h1>Needs Attention <span>✦</span></h1><p>{pendingEmployees.length} employees awaiting review for {formatMonth(toMonthString(monthDate))}.</p></div>
                <input type="month" className="date-chip cp-month-input" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} />
              </div>

              <section className="dashboard-card">
                {pendingEmployees.length ? pendingEmployees.map((e) => (
                  <article className="manager-review-item" key={e.id}>
                    <div><strong>{e.name}</strong><small>{e.email}</small></div>
                    <button className="cp-action-btn cp-action-primary" onClick={() => { setReviewEmployee(e.id); setTab('review') }}>Write review →</button>
                  </article>
                )) : <p className="empty-reviews">All employees have been reviewed for this month. ✓</p>}
              </section>
            </>
          )}

          <footer className="dashboard-footer">A clear view of everything that moves you forward.</footer>
        </div>
      </section>
    </main>
  )
}
