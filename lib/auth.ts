import { getServerSession } from "next-auth"
import { authOptions } from "./auth.config"

export { authOptions }

export async function getAuthSession() {
  return await getServerSession(authOptions)
}