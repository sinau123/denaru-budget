import type { PublicEnv } from '@/lib/configs/public-env'

declare global {
  interface Window {
    APP_RUNTIME_CONFIG: PublicEnv
  }
}

export {}