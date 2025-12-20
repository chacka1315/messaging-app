import validator from 'validator';

export function validateField(name, value) {
  switch (name) {
    case 'email': {
      return { isValid: validator.isEmail(value), err: 'Invalid email.' };
    }
    case 'password': {
      return {
        isValid: validator.isStrongPassword(value, {
          minLength: 8,
          minLowercase: 1,
          minUppercase: 1,
          minSymbols: 0,
        }),
        err: 'Password must have at least: 8 characters, one capital letter, one number.',
      };
    }
    case 'username': {
      let err;
      let isValid = false;
      if (!validator.isAlphanumeric(value, 'fr-FR', { ignore: " _.'" })) {
        err = 'Username can only contain letters and numbers.';
      } else if (!validator.isLength(value, { min: 2, max: 50 })) {
        err = 'Username must be between 2 and 50 characters.';
      } else {
        isValid = true;
        err = '';
      }
      return { isValid, err };
    }

    case 'bio': {
      return {
        isValid: validator.isLength(value, { max: 500 }),
        err: 'Bio must have at most 500 characters.',
      };
    }

    case 'birthday': {
      if (value) {
        return {
          isValid: validator.isDate(value),
          err: 'Birthday must be a valid date.',
        };
      }
      return { isValid: true, err: '' };
    }
    case 'avatar': {
      let isValid = false;
      let err = '';
      if (value.size > 5 * 1024 * 1024) {
        err = 'The avatar must not exceed 5 Mb.';
      } else if (!value.type.startsWith('image/')) {
        err = 'The avatar must be a valid image.';
      } else {
        isValid = true;
      }
      return { err, isValid };
    }

    case 'banner': {
      let isValid = false;
      let err = '';
      if (value.size > 5 * 1024 * 1024) {
        err = 'The banner must not exceed 5 Mb.';
      } else if (!value.type.startsWith('image/')) {
        err = 'The banner must be a valid image.';
      } else {
        isValid = true;
      }
      return { err, isValid };
    }

    default: {
      return { isValid: true, err: '' };
    }
  }
}

export function checkConfirmationPwd(pwd, confirm_pwd) {
  return {
    isValid: pwd === confirm_pwd,
    err: "Confirmation password doesn't match the password. ",
  };
}
