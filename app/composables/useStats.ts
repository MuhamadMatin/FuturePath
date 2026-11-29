/** Composable to fetch real dashboard statistics from Supabase. */
import type { Database } from '~/types/database.types'

interface RecentActivity {
  type: 'consultation' | 'interview'
  title: string
  date: string
  score?: number | null
}

export function useStats() {
  const supabase = useSupabaseClient<Database>()
  const user = useSupabaseUser()

  const totalConsultations = ref(0)
  const totalInterviews = ref(0)
  const latestScore = ref<number | null>(null)
  const recentActivity = ref<RecentActivity[]>([])
  const careerInterviewCount = ref(0)
  const educationInterviewCount = ref(0)
  const loading = ref(false)

  // Progress is calculated as percentage of completed interviews out of a target (e.g. 10)
  const TARGET_SESSIONS = 10
  const careerProgress = computed(() => Math.min(100, Math.round((careerInterviewCount.value / TARGET_SESSIONS) * 100)))
  const educationProgress = computed(() => Math.min(100, Math.round((educationInterviewCount.value / TARGET_SESSIONS) * 100)))

  async function fetchStats() {
    if (!user.value) return
    loading.value = true

    try {
      const userId = user.value.id

      // 1. Count total consultations
      const { count: consultCount } = await supabase
        .from('career_consultations')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .is('deleted_at', null)

      totalConsultations.value = consultCount ?? 0

      // 2. Count total completed interviews (those with a final_score)
      const { count: interviewCount } = await supabase
        .from('interview_simulations')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .is('deleted_at', null)
        .not('final_score', 'is', null)

      totalInterviews.value = interviewCount ?? 0

      // 3. Get latest interview score
      const { data: latestInterview } = await supabase
        .from('interview_simulations')
        .select('final_score, target_role, created_at')
        .eq('user_id', userId)
        .is('deleted_at', null)
        .not('final_score', 'is', null)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle()

      latestScore.value = latestInterview?.final_score ?? null

      // 4. Count career interviews (target_role not starting with "Beasiswa")
      const { data: allInterviews } = await supabase
        .from('interview_simulations')
        .select('target_role')
        .eq('user_id', userId)
        .is('deleted_at', null)
        .not('final_score', 'is', null)

      if (allInterviews) {
        careerInterviewCount.value = allInterviews.filter(
          (i) => !i.target_role.startsWith('Beasiswa')
        ).length
        educationInterviewCount.value = allInterviews.filter(
          (i) => i.target_role.startsWith('Beasiswa')
        ).length
      }

      // 5. Build recent activity list
      const activities: RecentActivity[] = []

      // Recent consultations
      const { data: recentConsults } = await supabase
        .from('career_consultations')
        .select('title, created_at')
        .eq('user_id', userId)
        .is('deleted_at', null)
        .order('created_at', { ascending: false })
        .limit(3)

      if (recentConsults) {
        for (const c of recentConsults) {
          activities.push({
            type: 'consultation',
            title: c.title,
            date: c.created_at,
          })
        }
      }

      // Recent interviews
      const { data: recentInterviews } = await supabase
        .from('interview_simulations')
        .select('target_role, final_score, created_at')
        .eq('user_id', userId)
        .is('deleted_at', null)
        .order('created_at', { ascending: false })
        .limit(3)

      if (recentInterviews) {
        for (const i of recentInterviews) {
          activities.push({
            type: 'interview',
            title: i.target_role,
            date: i.created_at,
            score: i.final_score,
          })
        }
      }

      // Sort by date descending
      activities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      recentActivity.value = activities.slice(0, 5)
    } catch (err) {
      console.error('[useStats] Failed to fetch stats:', err)
    } finally {
      loading.value = false
    }
  }

  return {
    totalConsultations,
    totalInterviews,
    latestScore,
    recentActivity,
    careerProgress,
    educationProgress,
    loading,
    fetchStats,
  }
}
