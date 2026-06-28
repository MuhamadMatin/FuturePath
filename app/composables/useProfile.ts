// Composable to fetch the current user's profile from the `users` table,
// including related `user_skills` and `user_educations` data.

import type { Database } from '~/types/database.types'

interface UserProfile {
  id: string
  full_name: string | null
  username: string | null
  birth_date: string | null
  auth_provider: string | null
  created_at: string
}

interface UserSkill {
  id: string
  proficiency_level: string | null
  skill: {
    id: string
    name: string
    category: {
      id: string
      name: string
    }
  }
}

interface UserEducation {
  id: string
  major: string
  start_year: number
  end_year: number | null
  institution: {
    id: string
    name: string
    type: string
  }
}

export function useProfile() {
  const supabase = useSupabaseClient<Database>()
  const user = useSupabaseUser()

  const profile = useState<UserProfile | null>('user_profile', () => null)
  const skills = useState<UserSkill[]>('user_skills', () => [])
  const educations = useState<UserEducation[]>('user_educations', () => [])
  const loading = useState<boolean>('profile_loading', () => false)
  const error = useState<string | null>('profile_error', () => null)


  async function fetchProfile(force = false) {
    if (!user.value) {
      error.value = 'Pengguna belum login.'
      return
    }

    loading.value = true
    error.value = null

    try {
      // 1. Fetch user profile
      const { data: profileData, error: profileError } = await supabase
        .from('users')
        .select('id, full_name, username, birth_date, auth_provider, created_at')
        .eq('id', user.value.sub)
        .is('deleted_at', null)
        .single()

      if (profileError) throw profileError
      profile.value = profileData as UserProfile

      // 2. Fetch user skills with related skill name & category
      const { data: skillsData, error: skillsError } = await supabase
        .from('user_skills')
        .select(`
          id,
          proficiency_level,
          skill:skills (
            id,
            name,
            category:skill_categories ( id, name )
          )
        `)
        .eq('user_id', user.value.sub)
        .is('deleted_at', null)

      if (skillsError) throw skillsError
      skills.value = (skillsData ?? []) as unknown as UserSkill[]

      // 3. Fetch user educations with institution info
      const { data: educationsData, error: educationsError } = await supabase
        .from('user_educations')
        .select(`
          id,
          major,
          start_year,
          end_year,
          institution:institutions ( id, name, type )
        `)
        .eq('user_id', user.value.sub)
        .is('deleted_at', null)
        .order('start_year', { ascending: false })

      if (educationsError) throw educationsError
      educations.value = (educationsData ?? []) as unknown as UserEducation[]
    } catch (err: any) {
      console.error('Failed to fetch profile:', err)
      error.value = err.message || 'Gagal memuat profil.'
    } finally {
      loading.value = false
    }
  }

  async function updateProfile(updates: Partial<Pick<UserProfile, 'full_name' | 'username' | 'birth_date'>>) {
    if (!user.value) return

    loading.value = true
    error.value = null

    try {
      const { error: updateError } = await supabase
        .from('users')
        .update({
          ...updates,
          updated_by: user.value.sub,
        })
        .eq('id', user.value.sub)

      if (updateError) throw updateError

      // Refresh profile data after update
      await fetchProfile()
    } catch (err: any) {
      console.error('Failed to update profile:', err)
      error.value = err.message || 'Gagal memperbarui profil.'
    } finally {
      loading.value = false
    }
  }

  return {
    profile,
    skills,
    educations,
    loading,
    error,
    fetchProfile,
    updateProfile,
  }
}
