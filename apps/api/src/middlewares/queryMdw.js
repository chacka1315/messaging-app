import { BadRequestError } from '../errors/CustomErrors.js';

// const retrieveChatFilters = (req, res, next) => {
//   const { recipientId, senderId } = req.query;

//   if (isNaN(recipientId) || isNaN(senderId)) {
//     const error = new BadRequestError('You must provide sender and recipient.');
//     return res.status(error.statusCode).json({
//       msg: error.message,
//     });
//   }

//   req.chatFilter = { recipientId, senderId };
//   next();
// };

const retrieveRecipientId = (req, res, next) => {
  const { recipientId } = req.query;
  const id = Number(recipientId);
  if (isNaN(id)) {
    const error = new BadRequestError('You must provide a valid recipient.');
    return res.status(error.statusCode).json({
      msg: error.message,
    });
  }

  req.recipientId = id;
  next();
};
export default { retrieveRecipientId };
