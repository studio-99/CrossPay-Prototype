import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { AuthProvider } from './auth/AuthContext'
import { PaymentProvider } from './payment/PaymentContext'
import { WagmiProvider } from 'wagmi'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { wagmiConfig } from './config/blockchain'
import './styles.css'

const queryClient = new QueryClient()
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <WagmiProvider config={wagmiConfig}><QueryClientProvider client={queryClient}><AuthProvider><PaymentProvider><App /></PaymentProvider></AuthProvider></QueryClientProvider></WagmiProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
