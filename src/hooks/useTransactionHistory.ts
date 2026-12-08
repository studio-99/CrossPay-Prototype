import { useEffect, useState } from 'react'
import { listBackendTransactions, listTransactions, type WalletTransactionRecord } from '../services/transactionHistory'

export function useTransactionHistory(address?: string) {
  const [records, setRecords] = useState<WalletTransactionRecord[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(false)
  useEffect(() => {
    if (!address) { setRecords([]); setIsLoading(false); setError(false); return }
    let cancelled = false
    const refreshLegacy = () => setRecords(listTransactions(address))
    refreshLegacy()
    setIsLoading(true)
    setError(false)
    void listBackendTransactions(address).then((backend) => {
      if (cancelled) return
      const hashes = new Set(backend.map((record) => record.hash.toLowerCase()))
      const legacy = listTransactions(address).filter((record) => !hashes.has(record.hash.toLowerCase()))
      setRecords([...backend, ...legacy])
      setError(false)
    }).catch(() => {
      if (cancelled) return
      setRecords(listTransactions(address))
      setError(true)
    }).finally(() => { if (!cancelled) setIsLoading(false) })
    window.addEventListener('crosspay:transactions-changed', refreshLegacy)
    return () => { cancelled = true; window.removeEventListener('crosspay:transactions-changed', refreshLegacy) }
  }, [address])
  return { records, isLoading, error }
}
