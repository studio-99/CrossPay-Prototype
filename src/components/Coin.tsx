type CoinProps = {
  symbol: '$' | '₹'
  size?: 'lg' | 'sm'
  tone?: 'blue' | 'gold'
  className?: string
}

/** Tactile 3D-styled currency coin using CSS gradients and specular rim highlights. */
export function Coin({ symbol, size = 'lg', tone = 'gold', className = '' }: CoinProps) {
  return (
    <div
      className={`hero-coin hero-coin-${size} hero-coin-${tone} ${className}`.trim()}
      aria-hidden="true"
    >
      <div className="hero-coin-rim">
        <div className="hero-coin-face">
          <span className="hero-coin-symbol">{symbol}</span>
        </div>
      </div>
    </div>
  )
}
