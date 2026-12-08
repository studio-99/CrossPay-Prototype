import { Link, NavLink } from 'react-router-dom'
import { Brand } from './Brand'
import { Button } from './ui'
import { useAuth } from '../auth/AuthContext'
import { useNavigate } from 'react-router-dom'

export function Header() {
  const { authenticated, logout } = useAuth()
  const navigate = useNavigate()
  return <header className="site-header"><div className="header-inner"><Brand /><nav className="main-nav" aria-label="Main navigation"><NavLink to="/" end>Overview</NavLink><NavLink to="/send">Send</NavLink><NavLink to="/receive">Receive</NavLink><NavLink to="/activity">Activity</NavLink></nav><div className="header-actions"><span className="header-environment"><i /> Sepolia demo</span>{authenticated ? <><Link to="/dashboard" className="account-link">My account <span aria-hidden="true">↗</span></Link><Button size="small" variant="secondary" onClick={() => { logout(); navigate('/', { replace: true }) }}>Log out</Button></> : <><Link to="/login" className="login-link">Log in</Link><Button as="link" to="/login" size="small">Get started</Button></>}</div></div></header>
}
