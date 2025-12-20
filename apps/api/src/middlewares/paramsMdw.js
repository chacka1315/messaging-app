import { BadRequestError } from '../errors/CustomErrors.js';

const retrieveUserId = (req, res, next, userid) => {
  const id = Number(userid);
  if (isNaN(id)) {
    const error = new BadRequestError('User id must be an integer.');
    return res.status(error.statusCode).json({
      msg: error.message,
    });
  }
  req.userid = id;
  next();
};

const retrieveMsgId = (req, res, next, msgId) => {
  const id = Number(msgId);
  if (isNaN(id)) {
    const error = new BadRequestError('Message id must be an integer.');
    return res.status(error.statusCode).json({
      msg: error.message,
    });
  }
  req.messageId = id;
  next();
};

export default { retrieveUserId, retrieveMsgId };
