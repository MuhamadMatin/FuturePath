import { requireRole, BK_STAFF_ROLES } from '../../utils/auth'
import { getSupabaseClient } from '../../utils/supabaseServer'

function extractFirst<T>(val: unknown): T | null {
  if (Array.isArray(val)) return (val[0] as T | undefined) ?? null
  if (typeof val === 'object' && val !== null) return val as T
  return null
}

export default defineEventHandler(async (event) => {
  await requireRole(event, BK_STAFF_ROLES)
  const client = await getSupabaseClient(event)
  const query = getQuery(event)

  const search = String(query.search || '').trim().toLowerCase()
  const filter = String(query.filter || 'all')

  // Find student role ID
  const { data: studentRole } = await client
    .from('roles')
    .select('id')
    .eq('code', 'student')
    .is('deleted_at', null)
    .maybeSingle()

  if (!studentRole) {
    return {
      metrics: {
        totalStudents: 0,
        highUrgency: 0,
        pendingBk: 0,
        completedInterview: 0,
      },
      students: [],
    }
  }

  const { data: usersData, error: usersErr } = await client
    .from('users')
    .select('id, full_name, username, birth_date, created_at')
    .eq('role_id', studentRole.id)
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
    .limit(200)

  if (usersErr) {
    throw createError({
      statusCode: 500,
      message: `Gagal memuat daftar siswa binaan: ${usersErr.message}`,
    })
  }

  const studentsRaw = usersData || []
  const studentIds = studentsRaw.map((u) => u.id)

  if (studentIds.length === 0) {
    return {
      metrics: {
        totalStudents: 0,
        highUrgency: 0,
        pendingBk: 0,
        completedInterview: 0,
      },
      students: [],
    }
  }

  const [educationsRes, skillsRes, consultsRes, interviewResultsRes] =
    await Promise.all([
      client
        .from('user_educations')
        .select('user_id, major, start_year, end_year, institution:institutions(name, type)')
        .in('user_id', studentIds)
        .is('deleted_at', null)
        .order('start_year', { ascending: false }),
      client
        .from('user_skills')
        .select('user_id, proficiency_level, skill:skills(name)')
        .in('user_id', studentIds)
        .is('deleted_at', null),
      client
        .from('career_consultations')
        .select('id, user_id, title, status, urgency, session_type, updated_at, created_at')
        .in('user_id', studentIds)
        .is('deleted_at', null)
        .order('updated_at', { ascending: false }),
      client
        .from('result_interview')
        .select('user_id, overall_score, created_at')
        .in('user_id', studentIds)
        .is('deleted_at', null)
        .order('created_at', { ascending: false }),
    ])

  const eduMap = new Map<
    string,
    { major: string; institution: string | null; type: string | null }
  >()
  for (const edu of educationsRes.data || []) {
    if (!eduMap.has(edu.user_id)) {
      const inst = extractFirst<{ name?: string; type?: string }>(edu.institution)
      eduMap.set(edu.user_id, {
        major: edu.major,
        institution: inst?.name || null,
        type: inst?.type || null,
      })
    }
  }

  const skillMap = new Map<string, string[]>()
  for (const row of skillsRes.data || []) {
    const skillObj = extractFirst<{ name?: string }>(row.skill)
    if (skillObj?.name) {
      const list = skillMap.get(row.user_id) || []
      list.push(skillObj.name)
      skillMap.set(row.user_id, list)
    }
  }

  const consultMap = new Map<
    string,
    {
      total: number
      pendingCount: number
      hasHighUrgency: boolean
      latestId: string | null
      latestStatus: string | null
      latestTitle: string | null
      latestAt: string | null
    }
  >()
  for (const c of consultsRes.data || []) {
    const agg = consultMap.get(c.user_id) || {
      total: 0,
      pendingCount: 0,
      hasHighUrgency: false,
      latestId: null,
      latestStatus: null,
      latestTitle: null,
      latestAt: null,
    }
    agg.total += 1
    if (c.status === 'pending_bk') agg.pendingCount += 1
    if (c.urgency === 'high' && c.status !== 'completed') agg.hasHighUrgency = true
    if (!agg.latestId) {
      agg.latestId = c.id
      agg.latestStatus = c.status
      agg.latestTitle = c.title
      agg.latestAt = c.updated_at || c.created_at
    }
    consultMap.set(c.user_id, agg)
  }

  const interviewMap = new Map<
    string,
    { count: number; latestScore: number | null }
  >()
  for (const r of interviewResultsRes.data || []) {
    const agg = interviewMap.get(r.user_id) || { count: 0, latestScore: null }
    agg.count += 1
    if (agg.latestScore === null) {
      agg.latestScore = r.overall_score
    }
    interviewMap.set(r.user_id, agg)
  }

  let directory = studentsRaw.map((u) => {
    const edu = eduMap.get(u.id) || null
    const skills = skillMap.get(u.id) || []
    const consult = consultMap.get(u.id) || {
      total: 0,
      pendingCount: 0,
      hasHighUrgency: false,
      latestId: null,
      latestStatus: null,
      latestTitle: null,
      latestAt: null,
    }
    const interview = interviewMap.get(u.id) || { count: 0, latestScore: null }

    return {
      id: u.id,
      full_name: u.full_name || u.username || 'Siswa',
      username: u.username,
      created_at: u.created_at,
      major: edu?.major || null,
      institution: edu?.institution || null,
      institution_type: edu?.type || null,
      skills,
      consultation_count: consult.total,
      pending_bk_count: consult.pendingCount,
      has_high_urgency: consult.hasHighUrgency,
      latest_consultation_id: consult.latestId,
      latest_consultation_status: consult.latestStatus,
      latest_consultation_title: consult.latestTitle,
      latest_activity_at: consult.latestAt || u.created_at,
      interview_count: interview.count,
      latest_interview_score: interview.latestScore,
    }
  })

  const metrics = {
    totalStudents: directory.length,
    highUrgency: directory.filter((s) => s.has_high_urgency).length,
    pendingBk: directory.filter((s) => s.pending_bk_count > 0).length,
    completedInterview: directory.filter((s) => s.interview_count > 0).length,
  }

  if (filter === 'high_urgency') {
    directory = directory.filter((s) => s.has_high_urgency)
  } else if (filter === 'pending_bk') {
    directory = directory.filter((s) => s.pending_bk_count > 0)
  } else if (filter === 'has_interview') {
    directory = directory.filter((s) => s.interview_count > 0)
  }

  if (search) {
    directory = directory.filter((s) => {
      const haystack = [
        s.full_name,
        s.username || '',
        s.major || '',
        s.institution || '',
        ...s.skills,
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(search)
    })
  }

  return {
    metrics,
    students: directory,
  }
})
