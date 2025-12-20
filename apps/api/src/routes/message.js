import express from 'express';
import messageController from '../controllers/messageController.js';
import paramsMdw from '../middlewares/paramsMdw.js';
import { CustomMulterError } from '../errors/CustomErrors.js';
import { MulterError } from 'multer';
import uploadMdw from '../middlewares/uploadMdw.js';
import validation from '../middlewares/validation.js';
import queryMdw from '../middlewares/queryMdw.js';

const messageRouter = express.Router();

messageRouter.param('messageId', paramsMdw.retrieveMsgId);

messageRouter.post(
  '/',
  queryMdw.retrieveRecipientId,
  uploadMdw.messageUploader(),
  validation.validateCreateMessage,
  messageController.createMessage,
);

messageRouter.get(
  '/conversation',
  queryMdw.retrieveRecipientId,
  messageController.getConversation,
);

messageRouter.put(
  '/:messageId',
  paramsMdw.retrieveMsgId,
  validation.validateUpdateMessage,
  messageController.updateMessage,
);

messageRouter.delete(
  '/:messageId',
  paramsMdw.retrieveMsgId,
  messageController.deleteMessage,
);

//Uploads errors handling
messageRouter.use((err, req, res, next) => {
  if (err instanceof MulterError) {
    const multerErr = new CustomMulterError(err.code);
    return res.status(multerErr.statusCode).json({
      msg: multerErr.message,
    });
  }
  next(err);
});

export default messageRouter;
