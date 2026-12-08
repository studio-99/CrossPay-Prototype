import { useAccount, useConnect, useDisconnect, useSwitchChain } from 'wagmi'
import { testnet } from '../config/blockchain'

export function useWallet() {
  const account = useAccount()
  const connection = useConnect()
  const disconnection = useDisconnect()
  const switcher = useSwitchChain()
  const address = account.address
  const supported = !account.isConnected || account.chainId === testnet.id
  return {
    address,
    isConnected: account.isConnected,
    isConnecting: connection.isPending,
    chainId: account.chainId,
    isSupportedNetwork: supported,
    connect: () => connection.connect({ connector: connection.connectors[0], chainId: testnet.id }),
    disconnect: () => disconnection.disconnect({ connector: account.connector }),
    isDisconnecting: disconnection.isPending,
    switchToTestnet: () => switcher.switchChain({ chainId: testnet.id }),
    error: connection.error ?? disconnection.error ?? switcher.error,
  }
}
