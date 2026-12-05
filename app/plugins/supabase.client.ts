import type { Session, SupabaseClient, User } from '@supabase/supabase-js'
import { createClient } from '@supabase/supabase-js'
import { resolveSupabasePublicConfig } from '~/utils/supabaseConfig'

export type AuthReadyState = boolean

declare module '#app' {
  interface NuxtApp {
    $supabase: SupabaseClient | null
  }
}

declare module 'vue' {
  interface ComponentCustomProperties {
    $supabase: SupabaseClient | null
  }
}

export default defineNuxtPlugin({
  name: 'supabase-client',
  setup() {
    const runtimeConfig = useRuntimeConfig()
    const resolved = resolveSupabasePublicConfig(runtimeConfig.public)

    const user = useState<User | null>('auth-user', () => null)
    const session = useState<Session | null>('auth-session', () => null)
    const ready = useState<AuthReadyState>('auth-ready', () => false)
    const authError = useState<string | null>('auth-error', () => null)

    if (!resolved.configured) {
      ready.value = true
      return {
        provide: {
          supabase: null as SupabaseClient | null,
        },
      }
    }

    const client = createClient(resolved.url, resolved.anonKey, {
      auth: {
        flowType: 'pkce',
        detectSessionInUrl: false,
        persistSession: true,
        autoRefreshToken: true,
      },
    })

    let subscription: { unsubscribe: () => void } | null = null

    const applySession = (next: Session | null) => {
      session.value = next
      user.value = next?.user ?? null
    }

    void client.auth.getSession()
      .then(({ data, error }) => {
        if (error) {
          authError.value = error.message
          applySession(null)
        }
        else {
          applySession(data.session)
        }
      })
      .catch((error: unknown) => {
        authError.value = error instanceof Error ? error.message : 'Failed to restore session'
        applySession(null)
      })
      .finally(() => {
        ready.value = true
      })

    const { data } = client.auth.onAuthStateChange((_event, nextSession) => {
      applySession(nextSession)
      ready.value = true
    })
    subscription = data.subscription

    if (import.meta.client) {
      window.addEventListener('unload', () => {
        subscription?.unsubscribe()
      }, { once: true })
    }

    return {
      provide: {
        supabase: client as SupabaseClient | null,
      },
    }
  },
})
