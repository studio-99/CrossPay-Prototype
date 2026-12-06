import { Link } from 'react-router-dom'

export function Brand() {
  return <Link to="/" className="brand" aria-label="CrossPay home"><span className="brand-mark" aria-hidden="true"><span /><span /></span><span className="brand-name">Cross<span>Pay</span></span></Link>
}
