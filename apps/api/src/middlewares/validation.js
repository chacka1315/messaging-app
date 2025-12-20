import { body } from 'express-validator';
import prisma from '../prisma/prisma.js';
import { validationResult } from 'express-validator';
import { BadRequestError } from '../errors/CustomErrors.js';
import { fileTypeFromBuffer } from 'file-type';

//errors messages
const alphaNumErr = 'must contain only letters and numbers.';
const emailErr = 'This email is not a valid one.';
const passwordErr = `Password must contain at least one capital letter, one lowercase letter, and one number.`;

//Custom validators
const emailNotInUse = async (value) => {
  const user = await prisma.user.findUnique({ where: { email: value } });
  if (user) throw new Error('This email has already an account.');
};

const usernameNotInUse = async (value) => {
  const user = await prisma.user.findUnique({ where: { username: value } });
  if (user) throw new Error('This username is not available.');
};

const updateUsernameNotInUse = async (value, { req }) => {
  const user = await prisma.user.findUnique({
    where: { username: value },
  });

  if (user && user.id !== req.user.id) {
    throw new Error('This username is not available.');
  }
};

const confirmationPasswordMatchPassword = (value, { req }) => {
  if (value !== req.body.password) {
    throw new Error('Confirmation password does not match the password.');
  }
  return true;
};

const checkValidation = (req, res, next) => {
  const validationErr = validationResult(req);
  if (!validationErr.isEmpty()) {
    let errors = validationErr.array();
    const err = new BadRequestError('Some fields are invalid.');
    return res.status(err.statusCode).json({
      msg: err.message,
      formErrors: errors,
    });
  }
  next();
};

//Validations chains
const validateSignup = [
  body('email').trim().isEmail().withMessage(emailErr).custom(emailNotInUse),
  body('password_confirmation').custom(confirmationPasswordMatchPassword),
  body('username')
    .trim()
    .isAlphanumeric('fr-FR', { ignore: " '._" })
    .withMessage(`Username ${alphaNumErr}`)
    .isLength({ min: 3, max: 50 })
    .withMessage('Username must be between 3 and 50 cahracters.')
    .custom(usernameNotInUse),
  body('password')
    .trim()
    .isLength({ min: 8 })
    .withMessage('Password must contain at least 8 characters')
    .isStrongPassword({
      minLength: 8,
      minLowercase: 1,
      minUppercase: 1,
      minNumbers: 1,
      minSymbols: 0,
    })
    .withMessage(passwordErr),
  checkValidation,
];

const validateLogin = [
  body('password')
    .trim()
    .isLength({ min: 8 })
    .withMessage('Password must contain at least 8 characters'),
  body('email').trim().isEmail().withMessage(emailErr),
  checkValidation,
];

const imageValidation = async (req, res, next) => {
  try {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

    let uploadErrs = req.uploadErrs ? req.uploadErrs : [];

    for (const [key, value] of Object.entries(req.files)) {
      const type = await fileTypeFromBuffer(value[0].buffer);
      if (!type || !allowed.includes(type.mime)) {
        uploadErrs.push({
          path: key,
          msg: `Your ${key} is not a valid image.`,
        });
      }
    }

    req.uploadErrs = uploadErrs;
    next();
  } catch (err) {
    next(err);
  }
};

const validateCreateMessage = [
  async (req, res, next) => {
    try {
      const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

      let uploadErrs = req.uploadErrs ? req.uploadErrs : [];

      for (const file of req.files) {
        const type = await fileTypeFromBuffer(file.buffer);
        if (!type || !allowed.includes(type.mime)) {
          uploadErrs.push({
            path: file.fieldname,
            msg: `Only images are authorized in message.`,
          });
        }
      }

      req.uploadErrs = uploadErrs;
      next();
    } catch (err) {
      next(err);
    }
  },
  body('content')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Message content must have at most 1000 characters.'),
];

const validateUpdateMessage = [
  body('content')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Message content must have at most 1000 characters.'),
  checkValidation,
];

//----PROFILE UPDATING----
const validateProfile = [
  async (req, res, next) => {
    try {
      const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

      let uploadErrs = req.uploadErrs ? req.uploadErrs : [];

      for (const [key, value] of Object.entries(req.files)) {
        const type = await fileTypeFromBuffer(value[0].buffer);
        if (!type || !allowed.includes(type.mime)) {
          uploadErrs.push({
            path: key,
            msg: `Your ${key} is not a valid image.`,
          });
        }
      }

      req.uploadErrs = uploadErrs;
      next();
    } catch (err) {
      next(err);
    }
  },
  body('username')
    .trim()
    .isAlphanumeric('fr-FR', { ignore: " '._" })
    .withMessage(`Username ${alphaNumErr}`)
    .isLength({ min: 3, max: 50 })
    .withMessage('Username must be between 3 and 50 cahracters.')
    .custom(updateUsernameNotInUse),
  body('bio').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('birthday')
    .optional({ values: 'falsy' })
    .isDate()
    .withMessage('Birthday must be a valid date.'),
  body('country')
    .optional({ values: 'falsy' })
    .isAlpha('fr-FR', { ignore: " '-" })
    .isLength({ min: 2, max: 50 })
    .withMessage('Country name must be between 2 and 50 characters.'),
];

export default {
  validateLogin,
  validateCreateMessage,
  validateUpdateMessage,
  validateSignup,
  imageValidation,
  validateProfile,
};
