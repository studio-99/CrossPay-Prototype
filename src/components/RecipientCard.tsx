/** Floating recipient lookup card showing verified CrossPay identity. */
export function RecipientCard() {
  return (
    <div className="hero-float-card hero-recipient-card" aria-hidden="true">
      <div className="hero-card-eyebrow">Send to rahul@example.com</div>
      <div className="hero-recipient-row">
        <span className="hero-recipient-avatar">RK</span>
        <div className="hero-recipient-meta">
          <strong>Rahul Kumar - Verified</strong>
          <small>Instant UPI-style lookup</small>
        </div>
        <span className="hero-verified-check" aria-hidden="true">
          <svg viewBox="0 0 14 14" fill="none">
            <path
              d="M3 7.3 5.7 10 11 4.2"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </div>
    </div>
  )
}
