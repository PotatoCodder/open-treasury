# Security Implementation Plan

This document outlines the security controls currently implemented in Open Treasury (`v1`) and the phased hardening roadmap for production readiness.

## 1. Implemented Controls (`v1`)

| Control | Implementation | Location |
| :--- | :--- | :--- |
| **Schema Validation** | Strict `zod` validation on all auth payloads, rejecting malformed JSON and invalid fields | `lib/api/validate.ts`, `features/auth/components/schema/schemas.tsx` |
| **Stateless JWTs** | `jose` HS256 signing & verification with `iss`, `aud`, `sub`, `jti`, `iat`, and `exp` claims (`15m` access, `7d` refresh) | `lib/security/jwt.ts` |
| **Cookie Hardening** | `httpOnly`, `SameSite=Lax`, `Secure` (production), scoped `Path` (`/` for access, `/api/v1/auth` for refresh) | `lib/security/cookies.ts` |
| **Password Hashing** | `node:crypto` `scrypt` with 16-byte random salt and `timingSafeEqual` verification | `lib/security/password.ts` |
| **Rate Limiting** | Sliding-window per-IP rate limiting with `429` + `Retry-After` & `X-RateLimit-*` headers | `lib/api/rateLimit.ts` |
| **Security Headers** | `Cache-Control: no-store`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` | `lib/security/headers.ts` |
| **Anti-Enumeration** | Generic error/success messages on `login` and `forgot-password` | `app/api/v1/auth/*` |

---

## 2. Suggested Phased Hardening Roadmap

### Phase 1: Persistent Sessions & Token Rotation
- Store hashed refresh tokens in the database with `userId`, `jti`, `expiresAt`, and `revokedAt`.
- Implement `/api/v1/auth/refresh` with **refresh token rotation** and **reuse detection** (if a rotated token is reused, revoke the entire token family).
- Revoke all active refresh tokens on password reset (`/api/v1/auth/forgot-password`).

### Phase 2: Distributed Rate Limiting & Brute-Force Protection
- Replace the in-memory `Map` in `lib/api/rateLimit.ts` with **Redis / Upstash** so limits are shared across serverless/container instances.
- Add progressive account lockout or step-up CAPTCHA after repeated failed login attempts per account + IP.

### Phase 3: OTP & Multi-Step Verification Hardening
- Generate cryptographically random 6-digit OTPs (`crypto.randomInt(100000, 1000000)`), store only their HMAC/hash in DB/Redis with a **5–10 minute TTL**, and enforce a **max 5 verification attempts** per OTP.
- Bind OTP verification to the specific email/phone and action (`signup` vs `password-reset`).

### Phase 4: Edge, CSRF & Observability
- Add **Origin / Host header verification** on state-changing routes (`POST`, `PUT`, `PATCH`, `DELETE`) or a double-submit CSRF token for cross-origin protection.
- Configure **Content Security Policy (CSP)** and HSTS headers in `next.config.ts` or `proxy.ts`.
- Emit structured **security audit logs** (login success/failure, signup, password reset, token revocation) with request IDs and redacted PII.

---

## 3. Web3 & Blockchain Transparency Security

Because OpenTreasury anchors public financial transparency on the blockchain and connects directly to user Web3 wallets, the following controls apply:

| Control | Implementation / Plan | Location |
| :--- | :--- | :--- |
| **Non-Custodial Connection** | Read-safe wallet connection (`eth_requestAccounts` / `solana.connect`); OpenTreasury never requests or stores private keys or seed phrases | `features/web3/context/Web3Provider.tsx` |
| **Provider Isolation (EIP-6963)** | Uses EIP-6963 provider discovery so multiple extensions (e.g., MetaMask + Phantom) do not hijack `window.ethereum` | `features/web3/lib/walletDiscovery.ts` |
| **External Link Isolation** | All wallet install links and block explorer links open with `noopener,noreferrer` | `features/web3/components/*` |
| **Wallet-Based Auth (Roadmap)** | Implement Sign-In with Ethereum (SIWE / EIP-4361) and Sign-In with Solana (SIWS) with server-issued one-time nonces and domain binding before allowing wallet-authenticated write actions | Planned (`/api/v1/auth/web3/*`) |
| **On-Chain Integrity (Roadmap)** | Verify contract addresses, chain IDs, and cryptographic proof hashes client-side and server-side before displaying verified transparency badges | Planned (`features/web3/`) |
