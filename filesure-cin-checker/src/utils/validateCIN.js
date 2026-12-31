import { STATE_CODES } from './stateCodes.js'
import { COMPANY_TYPES } from './companyTypes.js'

export function validateCIN(input) {
  const cin = input.trim().toUpperCase()
  const errors = []
  const warnings = []

  if (!cin) {
    return {
      input,
      normalized: cin,
      type: 'Company',
      valid: false,
      errors: ['CIN cannot be empty.'],
      warnings,
    }
  }

  if (cin.length !== 21) {
    errors.push(
      `CIN must contain exactly 21 characters. Received ${cin.length}.`
    )
  }

  if (!/^[LU]/.test(cin)) {
    errors.push('The first character must be L (Listed) or U (Unlisted).')
  }

  if (cin.length >= 6 && !/^\d{5}$/.test(cin.slice(1, 6))) {
    errors.push('Characters 2–6 must contain a five-digit industry code.')
  }

  if (cin.length >= 8) {
    const stateCode = cin.slice(6, 8)

    if (!/^[A-Z]{2}$/.test(stateCode)) {
      errors.push('Characters 7–8 must contain a two-letter state code.')
    } else if (!STATE_CODES[stateCode]) {
      warnings.push(`Unrecognized state code: ${stateCode}.`)
    }
  }

  if (cin.length >= 12 && !/^\d{4}$/.test(cin.slice(8, 12))) {
    errors.push('Characters 9–12 must contain a four-digit incorporation year.')
  }

  if (cin.length >= 15) {
    const companyType = cin.slice(12, 15)

    if (!/^[A-Z]{3}$/.test(companyType)) {
      errors.push('Characters 13–15 must contain a three-letter company type code.')
    } else if (!COMPANY_TYPES[companyType]) {
      warnings.push(`Unrecognized company type code: ${companyType}.`)
    }
  }

  if (cin.length >= 21 && !/^\d{6}$/.test(cin.slice(15, 21))) {
    errors.push('Characters 16–21 must contain a six-digit ROC registration number.')
  }

  const year = cin.slice(8, 12)
  const stateCode = cin.slice(6, 8)
  const companyType = cin.slice(12, 15)

  const valid = errors.length === 0

  return {
    input,
    normalized: cin,
    type: 'Company',
    valid,
    status: valid
      ? cin[0] === 'L' ? 'Listed' : 'Unlisted'
      : 'Not determined',
    state: STATE_CODES[stateCode] || 'Unknown',
    incorporationYear: /^\d{4}$/.test(year) ? year : 'Unknown',
    companyType: COMPANY_TYPES[companyType] || 'Unknown',
    industryCode: cin.slice(1, 6),
    rocCode: cin.slice(15, 21),
    errors,
    warnings,
    verification: 'Format checked only. MCA registration not verified.',
  }
}
