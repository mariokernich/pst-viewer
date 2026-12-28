/** Public pages linked from the app (opened in the browser). */
export const links = {
  website: (locale: 'de' | 'en') => `https://mariokernich.github.io/pst-viewer/${locale}/docs/`,
  sourceCode: 'https://github.com/mariokernich/pst-viewer',
  reportProblem: 'https://github.com/mariokernich/pst-viewer/issues',
  /** Opens the App Store with the review form (Mac App Store version only). */
  macAppStoreReview: 'macappstore://apps.apple.com/app/id6820516765?action=write-review'
} as const
