/** Mock auth boundary for future backend integration. */
import { mockSender } from '../data/mockData'

export async function getCurrentUser() {
  return mockSender
}
