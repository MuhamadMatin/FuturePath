export function useGetUsername() {
  const user = useSupabaseUser()
  const { profile } = useProfile()
  const globalUserName = useState<string>('globalUserName', () => '')

  watchEffect(() => {
    const fallbackName =
      profile.value?.username ||
      profile.value?.full_name ||
      user.value?.user_metadata?.username ||
      user.value?.user_metadata?.full_name ||
      user.value?.email ||
      'Pengguna'

    globalUserName.value = fallbackName
  })

  return { userName: globalUserName }
}
