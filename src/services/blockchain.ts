/** Placeholder boundary. Milestone 1 intentionally performs no blockchain calls. */
export const blockchainService = {
  mode: 'mock' as const,
  async getSettlementStatus() {
    return { network: 'Testnet', status: 'confirmed' as const, simulated: true }
  },
}
