import type { ButtonHTMLAttributes, HTMLAttributes, InputHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'quiet'; size?: 'small' | 'medium' | 'large'; as?: 'button' | 'link'; to?: string }
export function Button({ variant = 'primary', size = 'medium', as = 'button', to, className = '', children, ...props }: ButtonProps) {
  const classes = `button button-${variant} button-${size} ${className}`
  return as === 'link' && to ? <Link className={classes} to={to}>{children}</Link> : <button className={classes} {...props}>{children}</button>
}

export function Card({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) { return <div className={`card ${className}`} {...props} /> }

type InputProps = InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string; error?: string }
export function Input({ label, hint, error, id, ...props }: InputProps) {
  const inputId = id ?? props.name ?? label.toLowerCase().replace(/\s+/g, '-')
  return <div className="field"><label htmlFor={inputId}>{label}</label><input id={inputId} aria-invalid={Boolean(error)} aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined} {...props} />{error ? <span className="field-error" id={`${inputId}-error`}>{error}</span> : hint ? <span className="field-hint" id={`${inputId}-hint`}>{hint}</span> : null}</div>
}

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'success' | 'warning' }) { return <span className={`badge badge-${tone}`}>{children}</span> }

export function StatusBadge({ status }: { status: 'confirmed' | 'pending' | 'failed' }) {
  const labels = { confirmed: 'Confirmed', pending: 'Processing', failed: 'Needs attention' }
  return <Badge tone={status === 'confirmed' ? 'success' : status === 'pending' ? 'warning' : 'neutral'}><span className="dot" />{labels[status]}</Badge>
}

export function LoadingIndicator({ label = 'Loading' }: { label?: string }) { return <div className="loading-indicator" role="status"><span className="spinner" aria-hidden="true" />{label}</div> }
export function Divider() { return <hr className="divider" /> }
export function Toast({ message }: { message: string }) { return <div className="toast" role="status"><span className="toast-check">✓</span>{message}</div> }
