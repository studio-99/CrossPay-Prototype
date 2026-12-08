import { createClient } from '@supabase/supabase-js'
import { isAddress } from 'viem'

const url = process.env.SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
const address = process.env.DEMO_RECIPIENT_ADDRESS
if (!url || !serviceKey) throw new Error('Set SUPABASE_URL and server-only SUPABASE_SERVICE_ROLE_KEY.')
if (!address || !isAddress(address)) throw new Error('Set DEMO_RECIPIENT_ADDRESS to a valid Sepolia address before seeding.')

const supabase = createClient(url, serviceKey, { auth: { persistSession: false } })
let { data: identifier } = await supabase.from('identifiers').select('user_id').eq('normalized_value', 'rahul@example.com').maybeSingle()
if (!identifier) {
  const { data: user, error: userError } = await supabase.from('users').insert({ display_name: 'Rahul Kumar' }).select('id').single()
  if (userError) throw userError
  const { error: walletError } = await supabase.from('wallets').insert({ user_id: user.id, address: address.toLowerCase(), chain: 'sepolia', is_primary: true })
  if (walletError) throw walletError
  const { error: identifierError } = await supabase.from('identifiers').insert({ user_id: user.id, type: 'email', value: 'rahul@example.com', normalized_value: 'rahul@example.com', verified: true })
  if (identifierError) throw identifierError
} else {
  const { error } = await supabase.from('wallets').upsert({ user_id: identifier.user_id, address: address.toLowerCase(), chain: 'sepolia', is_primary: true }, { onConflict: 'chain,address' })
  if (error) throw error
}
console.log('Demo recipient is ready.')
