/**
 * Speculation rules for top internal navigation paths.
 * Shared verbatim by the root layout <script type="speculationrules"> and the
 * CSP hash allowlist so the rules are allowed even on nonce-only CSP routes.
 */
export const SPECULATION_RULES = '{"prerender":[{"source":"list","urls":["/services","/blog","/nae","/formulaires","/calculateur-prix-referentiel","/contact","/fr","/fr/services","/fr/blog","/fr/nae"]}],"prefetch":[{"source":"list","urls":["/a-propos","/useful-links","/fr/a-propos","/fr/useful-links"]}]}' as const;

/** SHA-256 base64 digest of SPECULATION_RULES (verified by tests/middleware.test.ts). */
export const SPECULATION_RULES_CSP_HASH =
  'sha256-xkaGUyIT++gYYp4WmU4lK3YlN4MW+5VFPOp5lni7Smo=';
