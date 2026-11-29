import { requireRole, BK_STAFF_ROLES } from '../../utils/auth'
import { getSupabaseClient } from '../../utils/supabaseServer'

interface InstitutionSnippet {
  name: string
  type: string
}

function extractFirst<T>(val: unknown): T | null {
  if (Array.isArray(val)) return (val[0] as T | undefined) ?? null
  if (typeof val === 'object' && val !== null) return val as T
  return null
}

function getStatusSortRank(status: string): number {
  if (status === 'pending_bk') return 1
  if (status === 'bk_takeover') return 2
  if (status === 'ai_draft' || status === 'active') return 3
  if (status === 'verified_bk') return 4
  return 5
}

function getUrgencySortRank(urgency: string): number {
  if (urgency === 'high') return 1
  if (urgency === 'medium') return 2
  return 3
}

export default defineEventHandler(async (event) => {
  await requireRole(event, BK_STAFF_ROLES)
  const client = await getSupabaseClient(event)
  const query = getQuery(event)

  const statusFilter = String(query.status || 'all')
  const urgencyFilter = String(query.urgency || 'all')
  const sessionTypeFilter = String(query.sessionType || 'all')
  const search = String(query.search || '').trim().toLowerCase()

  const { data: consultations, error: consultError } = await client
    .from('career_consultations')
    .select(
      'id, user_id, assigned_bk_id, title, status, session_type, urgency, topic_category, ai_summary, ai_suggested_action, is_ai_paused, escalated_at, created_at, updated_at',
    )
    .is('deleted_at', null)
    .order('updated_at', { ascending: false })
    .limit(200)

  if (consultError) {
    throw createError({
      statusCode: 500,
      message: `Gagal memuat antrean kasus BK: ${consultError.message}`,
    })
  }

  const allItems = consultations || []

  // Compute global queue metrics across all non-deleted consultations
  const metrics = {
    total: allItems.length,
    pendingReview: allItems.filter((c) => c.status === 'pending_bk').length,
    inTakeover: allItems.filter(
      (c) => c.status === 'bk_takeover' || c.is_ai_paused,
    ).length,
    highUrgency: allItems.filter(
      (c) => c.urgency === 'high' && c.status !== 'completed',
    ).length,
    verified: allItems.filter(
      (c) => c.status === 'verified_bk' || c.status === 'completed',
    ).length,
  }

  // Batch fetch student info & educations without ambiguous FK joins
  const userIds = Array.from(new Set(allItems.map((c) => c.user_id)))

  const studentMap = new Map<
    string,
    {
      id: string
      full_name: string
      username: string | null
      major: string | null
      institution: string | null
    }
  >()

  if (userIds.length > 0) {
    const [usersRes, educationsRes] = await Promise.all([
      client
        .from('users')
        .select('id, full_name, username')
        .in('id', userIds)
        .is('deleted_at', null),
      client
        .from('user_educations')
        .select('user_id, major, start_year, institution:institutions(name, type)')
        .in('user_id', userIds)
        .is('deleted_at', null)
        .order('start_year', { ascending: false }),
    ])

    for (const u of usersRes.data || []) {
      studentMap.set(u.id, {
        id: u.id,
        full_name: u.full_name || u.username || 'Siswa',
        username: u.username,
        major: null,
        institution: null,
      })
    }

    for (const edu of educationsRes.data || []) {
      const existing = studentMap.get(edu.user_id)
      if (existing && !existing.major) {
        const inst = extractFirst<InstitutionSnippet>(edu.institution)
        existing.major = edu.major
        existing.institution = inst?.name || null
      }
    }
  }

  // Enrich, filter, and prioritize queue items
  let enriched = allItems.map((c) => {
    const student = studentMap.get(c.user_id) || {
      id: c.user_id,
      full_name: 'Siswa',
      username: null,
      major: null,
      institution: null,
    }
    const summaryPoints = Array.isArray(c.ai_summary)
      ? c.ai_summary.filter((item): item is string => typeof item === 'string')
      : []

    return {
      id: c.id,
      title: c.title,
      status: c.status,
      session_type: c.session_type,
      urgency: c.urgency,
      topic_category: c.topic_category,
      ai_summary: summaryPoints,
      ai_suggested_action: c.ai_suggested_action,
      is_ai_paused: c.is_ai_paused,
      escalated_at: c.escalated_at,
      created_at: c.created_at,
      updated_at: c.updated_at,
      student,
    }
  })

  if (statusFilter !== 'all') {
    if (statusFilter === 'ai_draft') {
      enriched = enriched.filter(
        (c) => c.status === 'ai_draft' || c.status === 'active',
      )
    } else if (statusFilter === 'bk_takeover') {
      enriched = enriched.filter(
        (c) => c.status === 'bk_takeover' || c.is_ai_paused,
      )
    } else {
      enriched = enriched.filter((c) => c.status === statusFilter)
    }
  }

  if (urgencyFilter !== 'all') {
    enriched = enriched.filter((c) => c.urgency === urgencyFilter)
  }

  if (sessionTypeFilter !== 'all') {
    enriched = enriched.filter((c) => c.session_type === sessionTypeFilter)
  }

  if (search) {
    enriched = enriched.filter((c) => {
      const haystack = [
        c.title,
        c.topic_category || '',
        c.session_type,
        c.ai_suggested_action || '',
        c.student.full_name,
        c.student.username || '',
        c.student.major || '',
        c.student.institution || '',
        ...c.ai_summary,
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(search)
    })
  }

  enriched.sort((a, b) => {
    const urgencyDiff = getUrgencySortRank(a.urgency) - getUrgencySortRank(b.urgency)
    if (urgencyDiff !== 0) return urgencyDiff

    const statusDiff = getStatusSortRank(a.status) - getStatusSortRank(b.status)
    if (statusDiff !== 0) return statusDiff

    const timeA = new Date(a.escalated_at || a.updated_at || a.created_at).getTime()
    const timeB = new Date(b.escalated_at || b.updated_at || b.created_at).getTime()
    return timeB - timeA
  })

  return {
    metrics,
    items: enriched,
  }
})
