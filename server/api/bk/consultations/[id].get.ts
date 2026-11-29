import { requireRole, BK_STAFF_ROLES } from '../../../utils/auth'
import { getSupabaseClient, validateRouteUUID } from '../../../utils/supabaseServer'

function extractFirst<T>(val: unknown): T | null {
  if (Array.isArray(val)) return (val[0] as T | undefined) ?? null
  if (typeof val === 'object' && val !== null) return val as T
  return null
}

export default defineEventHandler(async (event) => {
  await requireRole(event, BK_STAFF_ROLES)
  const consultationId = validateRouteUUID(event, 'id')
  const client = await getSupabaseClient(event)

  const { data: consultation, error: consultError } = await client
    .from('career_consultations')
    .select(
      'id, user_id, assigned_bk_id, title, status, session_type, urgency, topic_category, ai_summary, ai_suggested_action, is_ai_paused, escalated_at, created_at, updated_at',
    )
    .eq('id', consultationId)
    .is('deleted_at', null)
    .maybeSingle()

  if (consultError || !consultation) {
    throw createError({
      statusCode: 404,
      message: 'Sesi konsultasi tidak ditemukan.',
    })
  }

  const [studentRes, educationsRes, skillsRes, messagesRes, decisionsRes, interviewsRes] =
    await Promise.all([
      client
        .from('users')
        .select('id, full_name, username, birth_date, created_at')
        .eq('id', consultation.user_id)
        .is('deleted_at', null)
        .maybeSingle(),
      client
        .from('user_educations')
        .select('id, major, start_year, end_year, institution:institutions(name, type)')
        .eq('user_id', consultation.user_id)
        .is('deleted_at', null)
        .order('start_year', { ascending: false }),
      client
        .from('user_skills')
        .select('id, proficiency_level, skill:skills(name, category:skill_categories(name))')
        .eq('user_id', consultation.user_id)
        .is('deleted_at', null),
      client
        .from('consultation_messages')
        .select(
          'id, role, content, sender_id, is_temporary_advice, verification_status, created_at',
        )
        .eq('consultation_id', consultationId)
        .is('deleted_at', null)
        .order('created_at', { ascending: true }),
      client
        .from('bk_decisions')
        .select(
          'id, bk_user_id, decision_type, priority_override, category_tag, official_note, created_at',
        )
        .eq('consultation_id', consultationId)
        .is('deleted_at', null)
        .order('created_at', { ascending: false }),
      client
        .from('result_interview')
        .select('id, overall_score, summary_feedback, created_at')
        .eq('user_id', consultation.user_id)
        .is('deleted_at', null)
        .order('created_at', { ascending: false })
        .limit(3),
    ])

  // Resolve counselor display names for decision history
  const bkUserIds = Array.from(
    new Set((decisionsRes.data || []).map((d) => d.bk_user_id)),
  )
  const counselorMap = new Map<string, string>()
  if (bkUserIds.length > 0) {
    const { data: counselors } = await client
      .from('users')
      .select('id, full_name, username')
      .in('id', bkUserIds)
      .is('deleted_at', null)

    for (const c of counselors || []) {
      counselorMap.set(c.id, c.full_name || c.username || 'Guru BK')
    }
  }

  const educations = (educationsRes.data || []).map((edu) => {
    const inst = extractFirst<{ name?: string; type?: string }>(edu.institution)
    return {
      id: edu.id,
      major: edu.major,
      start_year: edu.start_year,
      end_year: edu.end_year,
      institution_name: inst?.name || null,
      institution_type: inst?.type || null,
    }
  })

  const skills = (skillsRes.data || []).map((s) => {
    const skillObj = extractFirst<{ name?: string; category?: unknown }>(s.skill)
    const catObj = extractFirst<{ name?: string }>(skillObj?.category)
    return {
      id: s.id,
      name: skillObj?.name || 'Keahlian',
      category: catObj?.name || null,
      proficiency_level: s.proficiency_level,
    }
  })

  const summaryPoints = Array.isArray(consultation.ai_summary)
    ? consultation.ai_summary.filter((item): item is string => typeof item === 'string')
    : []

  const messages = messagesRes.data || []
  const latestAiAdvice =
    [...messages].reverse().find((m) => m.role === 'assistant') || null

  return {
    consultation: {
      ...consultation,
      ai_summary: summaryPoints,
    },
    student: {
      id: consultation.user_id,
      full_name:
        studentRes.data?.full_name || studentRes.data?.username || 'Siswa',
      username: studentRes.data?.username || null,
      birth_date: studentRes.data?.birth_date || null,
      educations,
      skills,
      recent_interviews: interviewsRes.data || [],
    },
    latestAiAdvice,
    messages,
    decisions: (decisionsRes.data || []).map((d) => ({
      ...d,
      counselor_name: counselorMap.get(d.bk_user_id) || 'Guru BK',
    })),
  }
})
