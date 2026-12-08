import { supabase } from '../lib/supabase'

export type ResolvedRecipient = { name: string; email: string; smartAccount: string; balance: number; currency: 'USDC'; verified: boolean }

/** Resolves a demo CrossPay identifier without exposing wallet details in the UI. */
export async function resolveRecipient(identifier: string): Promise<ResolvedRecipient | null> {
  if (!supabase) throw new Error('Recipient service is not configured. Add the Supabase URL and publishable key.')
  const trimmed = identifier.trim()
  const normalized = trimmed.includes('@') ? trimmed.toLowerCase() : trimmed.replace(/[^0-9+]/g, '')
  const { data, error } = await supabase.rpc('resolve_crosspay_identifier', { input_value: normalized })
  if (error) throw new Error('Recipient lookup is temporarily unavailable.')
  const row = data?.[0]
  return row ? { name: row.display_name, email: row.identifier, smartAccount: row.wallet_address, balance: 0, currency: 'USDC', verified: row.verified } : null
}
