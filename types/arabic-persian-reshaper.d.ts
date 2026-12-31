/**
 * The locked `arabic-persian-reshaper@1.0.1` ships no type declarations.
 * Declaring the used surface here (instead of a `@ts-expect-error` at the
 * import site) keeps `tsc --noEmit` green under the frozen Bun lockfile
 * and gives call sites a checked `convertArabic` signature.
 */
declare module 'arabic-persian-reshaper' {
  export const ArabicShaper: {
    convertArabic(text: string): string;
  };
}
