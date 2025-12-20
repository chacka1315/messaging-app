import jwt from 'jsonwebtoken';
import { UnauthorizedError } from '../errors/CustomErrors.js';

const verifyJWT = (req, res, next) => {
  const bearerHeader = req.headers['authorization'];
  if (!bearerHeader) {
    const error = new UnauthorizedError('Your are not authenticated.');
    return res.status(error.statusCode).json({
      msg: error.message,
    });
  }
  const token = bearerHeader.split(' ')[1];
  jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err, authData) => {
    if (err) {
      const error = new UnauthorizedError();
      return res.status(error.statusCode).json({
        msg: error.message,
      });
    }

    req.user = authData.user;
    next();
  });
};

export default { verifyJWT };
