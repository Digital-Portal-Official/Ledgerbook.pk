export const PASSWORD_MESSAGES_EN = {
  'errors.passwordRequired': 'Password is required.',
  'errors.passwordTooShort': 'Password must be at least 8 characters.',
  'errors.passwordNeedsUpper': 'Password must contain at least one uppercase letter.',
  'errors.passwordNeedsLower': 'Password must contain at least one lowercase letter.',
  'errors.passwordNeedsDigit': 'Password must contain at least one digit.',
  'errors.passwordNeedsSpecial': 'Password must contain at least one special character.',
};

export const PASSWORD_MESSAGES_UR = {
  'errors.passwordRequired': 'پاس ورڈ درج کرنا ضروری ہے۔',
  'errors.passwordTooShort': 'پاس ورڈ کم از کم 8 حروف کا ہونا چاہیے۔',
  'errors.passwordNeedsUpper': 'پاس ورڈ میں کم از کم ایک بڑا حرف ہونا چاہیے۔',
  'errors.passwordNeedsLower': 'پاس ورڈ میں کم از کم ایک چھوٹا حرف ہونا چاہیے۔',
  'errors.passwordNeedsDigit': 'پاس ورڈ میں کم از کم ایک نمبر ہونا چاہیے۔',
  'errors.passwordNeedsSpecial': 'پاس ورڈ میں کم از کم ایک خاص علامت ہونی چاہیے۔',
};

export const validatePassword = (password) => {
  if (typeof password !== 'string' || password.length === 0) {
    return {
      valid: false,
      errorKey: 'errors.passwordRequired',
      errorKeys: ['errors.passwordRequired'],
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
    return {
      valid: false,
      errorKey: errorKeys[0],
      errorKeys,
    };
  }

  return {
    valid: true,
    errorKey: null,
    errorKeys: [],
  };
};

export const getPasswordErrorMessage = (errorKey, isUrdu = false) => {
  if (!errorKey) return '';
  const map = isUrdu ? PASSWORD_MESSAGES_UR : PASSWORD_MESSAGES_EN;
  return map[errorKey] || errorKey;
};
