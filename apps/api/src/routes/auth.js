import express from 'express';
import authControler from '../controllers/authControler.js';
import validation from '../middlewares/validation.js';
const authRouter = express.Router();

authRouter.post(
  '/sign-up',
  validation.validateSignup,
  authControler.createUser,
);
authRouter.post('/login', validation.validateLogin, authControler.loginUser);
authRouter.get('/refresh', authControler.refreshUserToken);
authRouter.get('/logout', authControler.logoutUser);

export default authRouter;
