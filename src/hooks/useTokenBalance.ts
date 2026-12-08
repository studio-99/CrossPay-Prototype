import { formatUnits } from 'viem'
import { useReadContract } from 'wagmi'
import { testToken, testnet } from '../config/blockchain'
import { erc20Abi } from '../lib/erc20'
import { useWallet } from './useWallet'

export function useTokenBalance() {
  const { address, chainId } = useWallet()
  const query = useReadContract({ address: testToken.address, abi: erc20Abi, functionName: 'balanceOf', args: address ? [address] : undefined, chainId: testnet.id, query: { enabled: Boolean(address && testToken.address && chainId === testnet.id), retry: 1 } })
  const connectedData = address ? query.data : undefined
  return {
    ...query,
    data: connectedData,
    balance: connectedData === undefined ? null : Number(formatUnits(connectedData, testToken.decimals)),
    isLoading: Boolean(address) && query.isLoading,
    error: address ? query.error : null,
    configured: Boolean(testToken.address),
  }
}
