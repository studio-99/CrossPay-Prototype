type GlobeFallbackProps = { loading?: boolean }

export function GlobeFallback({ loading = false }: GlobeFallbackProps) {
  if (loading) {
    return <div className="globe-fallback globe-loading" role="status" aria-label="Loading global payment routes"><span className="globe-loading-sphere" /></div>
  }

  return (
    <div className="globe-fallback" role="img" aria-label="Static globe showing payment corridors from Kolkata to seven destinations">
      <svg viewBox="0 0 520 520" aria-hidden="true">
        <defs>
          <radialGradient id="globe-fill" cx="35%" cy="28%">
            <stop offset="0" stopColor="#fff" />
            <stop offset=".72" stopColor="#edf5ff" />
            <stop offset="1" stopColor="#d8e9fc" />
          </radialGradient>
          <pattern id="globe-dots" width="13" height="13" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.4" fill="#8db7ed" fillOpacity=".65" />
          </pattern>
          <clipPath id="globe-clip"><circle cx="260" cy="260" r="202" /></clipPath>
        </defs>
        <circle cx="260" cy="260" r="220" fill="#dcecff" fillOpacity=".28" />
        <circle cx="260" cy="260" r="202" fill="url(#globe-fill)" stroke="#b9d5f5" strokeWidth="1.5" />
        <g clipPath="url(#globe-clip)" fill="none" stroke="#a9c9ee" strokeOpacity=".42">
          <ellipse cx="260" cy="260" rx="92" ry="202" />
          <ellipse cx="260" cy="260" rx="162" ry="202" />
          <ellipse cx="260" cy="260" rx="202" ry="74" />
          <ellipse cx="260" cy="260" rx="202" ry="142" />
        </g>
        <g clipPath="url(#globe-clip)" fill="url(#globe-dots)">
          <path d="M82 160 114 119 159 111 185 139 171 166 144 177 128 210 97 201Z" />
          <path d="M189 209 219 194 246 207 254 239 237 265 221 308 199 288 194 252Z" />
          <path d="M250 151 298 130 353 144 386 176 370 203 328 207 310 236 278 222 252 192Z" />
          <path d="M341 275 376 260 409 280 403 310 375 328 349 309Z" />
          <path d="M128 220 392 220 392 335 128 335Z" />
        </g>
        <g fill="none" stroke="#285bd6" strokeWidth="2.2" strokeOpacity=".72">
          <path d="M287 282 Q190 104 124 170" />
          <path d="M287 282 Q218 135 216 162" />
          <path d="M287 282 Q303 196 310 202" />
          <path d="M287 282 Q340 326 368 331" />
          <path d="M287 282 Q240 346 224 347" />
          <path d="M287 282 Q182 230 160 229" />
          <path d="M287 282 Q332 178 346 174" />
        </g>
        <g fill="#285bd6" stroke="#fff" strokeWidth="3">
          <circle cx="287" cy="282" r="7" />
          <circle cx="124" cy="170" r="5" /><circle cx="216" cy="162" r="5" />
          <circle cx="310" cy="202" r="5" /><circle cx="368" cy="331" r="5" />
          <circle cx="224" cy="347" r="5" /><circle cx="160" cy="229" r="5" /><circle cx="346" cy="174" r="5" />
        </g>
      </svg>
    </div>
  )
}
