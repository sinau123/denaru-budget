import { getPublicEnv } from "@/lib/configs/public-env";
import { AuthProvider } from "./auth-provider";
import { I18nProvider } from "./i18n-provider";
import { QueryClientProvider } from "./query-client-provider";
import { RuntimeConfigProvider } from "./runtime-config-provider";

export function Providers({ children }: { children: React.ReactNode }) {
  const config = getPublicEnv()
  return (
    <RuntimeConfigProvider config={config}>
      <I18nProvider>
        <QueryClientProvider>
          <AuthProvider>{children}</AuthProvider>
        </QueryClientProvider>
      </I18nProvider>
    </RuntimeConfigProvider>
  );
}
