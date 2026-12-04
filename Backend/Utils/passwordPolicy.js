const PASSWORD_MESSAGES = {
  'errors.passwordRequired': 'Password is required.',
  'errors.passwordTooShort': 'Password must be at least 8 characters.',
  'errors.passwordNeedsUpper': 'Password must contain at least one uppercase letter.',
  'errors.passwordNeedsLower': 'Password must contain at least one lowercase letter.',
  'errors.passwordNeedsDigit': 'Password must contain at least one digit.',
  'errors.passwordNeedsSpecial': 'Password must contain at least one special character.',
};

const validatePassword = (password) => {
  if (typeof password !== 'string' || password.length === 0) {
    return {
      valid: false,
      errorKey: 'errors.passwordRequired',
      errorKeys: ['errors.passwordRequired'],
      message: PASSWORD_MESSAGES['errors.passwordRequired'],
    };
  }

  const errorKeys = [];

  if (password.length < 8) {
    errorKeys.push('errors.passwordTooShort');
  }
  if (!/[A-Z]/.test(password)) {
    errorKeys.push('errors.passwordNeedsUpper');
  }
  if (!/[a-z]/.test(password)) {
    errorKeys.push('errors.passwordNeedsLower');
  }
  if (!/\d/.test(password)) {
    errorKeys.push('errors.passwordNeedsDigit');
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    errorKeys.push('errors.passwordNeedsSpecial');
  }

  if (errorKeys.length > 0) {
    const firstKey = errorKeys[0];
    return {
      valid: false,
      errorKey: firstKey,
      errorKeys,
      message: PASSWORD_MESSAGES[firstKey],
    };
  }

  return {
    valid: true,
    errorKey: null,
    errorKeys: [],
    message: null,
  };
};

module.exports = {
  validatePassword,
  PASSWORD_MESSAGES,
};
