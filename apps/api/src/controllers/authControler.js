import prisma from '../prisma/prisma.js';
import bcrypt from 'bcryptjs';
import { matchedData } from 'express-validator';
import { BadRequestError, UnauthorizedError } from '../errors/CustomErrors.js';
import jwt from 'jsonwebtoken';

//--CREATE USER--
const createUser = async (req, res, next) => {
  const { username, password, email } = matchedData(req);

  try {
    const hashedPwd = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        username,
        email,
        password: hashedPwd,
        profile: {
          create: {},
        },
      },
    });

    user.password = password;
    res.status(201).json(user);
  } catch (error) {
    next(error);
  }
};

//--LOGIN USER--
const loginUser = async (req, res, next) => {
  const { email, password } = matchedData(req);

  try {
    const user = await prisma.user.findUnique({
      where: { email },
      include: { profile: true },
    });

    if (!user) {
      const error = new BadRequestError('No account with that email.');
      return res.status(error.statusCode).json({
        msg: error.message,
      });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      const error = new BadRequestError('Wrong password.');
      return res.status(error.statusCode).json({
        msg: error.message,
      });
    }

    const jwtPayload = {
      id: user.id,
      profileId: user.profile.id,
      username: user.username,
      avatarUrl: user.profile.avatarUrl,
    };

    const accessToken = jwt.sign(
      { user: jwtPayload },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: '15min' },
    );

    const refreshToken = jwt.sign(
      { user: jwtPayload },
      process.env.REFRESH_TOKEN_SECRET,
      { expiresIn: '30d' },
    );

    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken },
    });

    res.cookie('jwt', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      maxAge: 1000 * 60 * 60 * 24 * 30, //30 days
    });

    res.json({ token: accessToken });
  } catch (error) {
    next(error);
  }
};

//--REFRESH TOKEN--
const refreshUserToken = async (req, res, next) => {
  const cookies = req.cookies;

  if (!cookies?.jwt) {
    const error = new UnauthorizedError();
    return res.status(error.statusCode).json({ msg: error.message });
  }

  const refreshToken = cookies.jwt;

  try {
    const user = await prisma.user.findUnique({ where: { refreshToken } });

    if (!user) {
      const error = new UnauthorizedError();
      return res.status(error.statusCode).json({
        msg: error.message,
      });
    }

    jwt.verify(
      refreshToken,
      process.env.REFRESH_TOKEN_SECRET,
      (err, authData) => {
        if (err || user.id !== authData.user.id) {
          const error = new UnauthorizedError();
          return res.status(error.statusCode).json({
            msg: error.message,
          });
        }

        const jwtPayload = {
          id: authData.user.id,
          profileId: authData.user.profileId,
          username: authData.user.username,
          avatarUrl: authData.user.avatarUrl,
        };

        const accessToken = jwt.sign(
          { user: jwtPayload },
          process.env.ACCESS_TOKEN_SECRET,
          { expiresIn: '15min' },
        );

        res.json({ token: accessToken });
      },
    );
  } catch (error) {
    next(error);
  }
};

const logoutUser = async (req, res, next) => {
  const cookies = req.cookies;

  if (!cookies?.jwt) {
    return res.json({ msg: 'Logged out.' });
  }

  const refreshToken = cookies.jwt;

  try {
    const user = await prisma.user.findUnique({
      where: { refreshToken },
    });

    // Case 1 : Bad token / Already deleted / No user found
    if (!user) {
      res.clearCookie('jwt', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      });
      return res.json({ msg: 'Logged out.' });
    }

    // Case 2 : valid token -> I revoke it
    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken: null },
    });

    res.clearCookie('jwt', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    });

    return res.json({ msg: 'Logged out.' });
  } catch (error) {
    next(error);
  }
};

export default { createUser, loginUser, logoutUser, refreshUserToken };
