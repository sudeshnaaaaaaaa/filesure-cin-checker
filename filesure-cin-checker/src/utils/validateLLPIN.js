export function validateLLPIN(value) {
  const original = value ?? '';
  const normalized = original.trim().toUpperCase();

  if (!normalized) {
    return {
      isValid: false,
      type: 'LLP',
      normalized,
      errors: ['LLPIN cannot be empty.'],
      details: null,
    };
  }

  // Standard pattern: 3 letters, optional hyphen, 4 digits.
  const llpinPattern = /^[A-Z]{3}-?\d{4}$/;

  if (!llpinPattern.test(normalized)) {
    return {
      isValid: false,
      type: 'LLP',
      normalized,
      errors: [
        'Invalid LLPIN format. Expected 3 letters followed by 4 digits, optionally separated by a hyphen (example: ABC-1234).',
      ],
      details: null,
    };
  }

  const formatted = normalized.replace(
    /^([A-Z]{3})(\d{4})$/,
    '$1-$2',
  );

  return {
    isValid: true,
    type: 'LLP',
    normalized: formatted,
    errors: [],
    details: {
      entityType: 'Limited Liability Partnership',
      listingStatus: 'Not encoded in LLPIN',
      state: 'Not encoded in LLPIN',
      incorporationYear: 'Not encoded in LLPIN',
      companyType: 'Not applicable',
    },
  };
}