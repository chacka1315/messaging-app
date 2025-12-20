import express from 'express';
import userController from '../controllers/userController.js';
import paramsMdw from '../middlewares/paramsMdw.js';
import { CustomMulterError } from '../errors/CustomErrors.js';
import { MulterError } from 'multer';
import uploadMdw from '../middlewares/uploadMdw.js';
import validation from '../middlewares/validation.js';

const userRouter = express.Router();

userRouter.param('userid', paramsMdw.retrieveUserId);

userRouter.get('/', userController.getAllUsers);
userRouter.get('/in-touch-users', userController.getInTouchdUsers);
userRouter.get('/me', userController.getMe);
userRouter.put(
  '/me',
  uploadMdw.profileUploader(),
  validation.validateProfile,
  userController.updateProfile,
);
userRouter.delete('/me', userController.deleteMe);
userRouter.put('/status', userController.updateUserStatus);
userRouter.get('/:userid', userController.getProfile);

//Uploads errors handling
userRouter.use((err, req, res, next) => {
  if (err instanceof MulterError) {
    const multerErr = new CustomMulterError(err.code);
    return res.status(multerErr.statusCode).json({
      msg: multerErr.message,
    });
  }
  next(err);
});

export default userRouter;
