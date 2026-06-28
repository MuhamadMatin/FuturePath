export function useGetUsername() {
  const user = useSupabaseUser()
  const { profile } = useProfile()
  const globalUserName = useState<string>('globalUserName', () => '')

  watchEffect(() => {
    // Sinkronisasi nama pengguna dengan fallback bertingkat
    // Ini berjalan reaktif dan tersimpan secara global tanpa hydration mismatch
    const fallbackName =
      profile.value?.username ||
      profile.value?.full_name ||
      user.value?.user_metadata?.username ||
      user.value?.user_metadata?.full_name ||
      'Pengguna'

    globalUserName.value = fallbackName
  })

  return { userName: globalUserName }
}
