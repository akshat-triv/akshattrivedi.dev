import { describe, expect, it } from 'vitest'
import {
  isSupabaseConfigured,
  resolvePublishableAnonKey,
  resolveSupabasePublicConfig,
} from '../../app/utils/supabaseConfig'

describe('supabaseConfig', () => {
  it('requires both url and anon key', () => {
    expect(resolveSupabasePublicConfig({
      supabaseUrl: ' https://example.supabase.co/ ',
      supabaseAnonKey: ' anon-key ',
    })).toEqual({
      url: 'https://example.supabase.co',
      anonKey: 'anon-key',
      configured: true,
    })

    expect(isSupabaseConfigured({
      supabaseUrl: 'https://example.supabase.co',
      supabaseAnonKey: '',
    })).toBe(false)
  })

  it('falls back to chessApiAnonKey when shared key is empty', () => {
    expect(resolvePublishableAnonKey({
      supabaseAnonKey: '',
      chessApiAnonKey: ' chess-key ',
    })).toBe('chess-key')

    expect(resolvePublishableAnonKey({
      supabaseAnonKey: 'shared-key',
      chessApiAnonKey: 'chess-key',
    })).toBe('shared-key')
  })
})
