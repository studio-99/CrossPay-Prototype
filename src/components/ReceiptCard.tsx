/** Floating verified onchain receipt card (no raw hashes or wallet addresses). */
export function ReceiptCard() {
  return (
    <div className="hero-float-card hero-receipt-card" aria-hidden="true">
      <span className="hero-receipt-tick" aria-hidden="true">
        <svg viewBox="0 0 14 14" fill="none">
          <path
            d="M3 7.3 5.7 10 11 4.2"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <div className="hero-receipt-copy">
        <strong>Onchain receipt</strong>
        <small>Verified settlement</small>
      </div>
    </div>
  )
}
