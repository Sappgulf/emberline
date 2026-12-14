type ServerEnvironment = Record<string, string | undefined>;

export function readFederatedClient(serverEnv: ServerEnvironment) {
  if (serverEnv.VITE_AUTH_ENABLED?.trim() === "false") return null;
  const clientId = serverEnv.GROK_AUTH_CLIENT_ID?.trim();
  const clientSecret = serverEnv.GROK_AUTH_CLIENT_SECRET?.trim();
  return clientId && clientSecret ? { clientId, clientSecret } : null;
}

// The shared fixture identity is only an explicit local development feature.
// No inferred identity for public preview, production, or configured databases.
export function canUseLocalFixtureUser(serverEnv: ServerEnvironment, request?: Request) {
  if (serverEnv.NODE_ENV !== "development" || serverEnv.EMBERLINE_LOCAL_FIXTURE_USER?.trim() !== "true" ||
      serverEnv.DATABASE_URL?.trim() || !request) return false;
  const host = new URL(request.url).hostname;
  return host === "localhost" || host === "127.0.0.1" || host === "[::1]";
}
