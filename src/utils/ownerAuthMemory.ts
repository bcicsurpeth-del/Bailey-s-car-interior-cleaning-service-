// Holds the server-issued signed owner Bearer token strictly in memory (never localStorage/sessionStorage).
let inMemoryOwnerToken = '';

export function getOwnerToken(): string {
  return inMemoryOwnerToken;
}

export function setOwnerToken(token: string | null | undefined): void {
  inMemoryOwnerToken = typeof token === 'string' ? token.trim() : '';
}

export function hasOwnerToken(): boolean {
  return inMemoryOwnerToken.length > 0;
}
