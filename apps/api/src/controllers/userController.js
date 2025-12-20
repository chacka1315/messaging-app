import prisma from '../prisma/prisma.js';
import cloudinary from '../config/cloudinary.js';
import { BadRequestError } from '../errors/CustomErrors.js';
import { NotFoundError } from '../errors/CustomErrors.js';
import { matchedData, validationResult } from 'express-validator';

//getMe is about getting the connected user
const getMe = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      omit: { password: true, refreshToken: true },
      include: { profile: true },
    });

    if (!user) {
      const error = new NotFoundError('User does not exist.');
      return res.status(error.statusCode).json({
        msg: error.message,
      });
    }

    res.json(user);
  } catch (err) {
    next(err);
  }
};

const getAllUsers = async (req, res, next) => {
  //TO DO: Add filters like pagination
  const { username } = req.query;
  let users;

  try {
    if (username && username.length <= 50) {
      users = await prisma.user.findMany({
        where: { username: { contains: username, mode: 'insensitive' } },
        take: 10,
        orderBy: [{ lastSeen: 'desc' }, { username: 'asc' }],
        select: {
          id: true,
          username: true,
          lastSeen: true,
          createdAt: true,
          profile: { select: { id: true, avatarUrl: true, bio: true } },
        },
      });
    } else {
      users = await prisma.user.findMany({
        orderBy: [{ lastSeen: 'desc' }, { username: 'asc' }],
        select: {
          id: true,
          username: true,
          lastSeen: true,
          createdAt: true,
          profile: { select: { id: true, avatarUrl: true, bio: true } },
        },
      });
    }

    res.json(users);
  } catch (err) {
    next(err);
  }
};

const getInTouchdUsers = async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      where: {
        OR: [
          {
            sentMessages: {
              some: {
                recipientId: req.user.id,
              },
            },
          },
          {
            receivedMessages: {
              some: {
                senderId: req.user.id,
              },
            },
          },
        ],
      },
      select: {
        id: true,
        username: true,
        lastSeen: true,
        createdAt: true,
        profile: { select: { id: true, avatarUrl: true, bio: true } },
      },
    });

    res.json(users);
  } catch (error) {
    next(error);
  }
};

const getProfile = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userid },
      omit: { password: true, refreshToken: true },
      include: { profile: true },
    });

    if (!user) {
      const error = new NotFoundError('User does not exist.');
      return res.status(error.statusCode).json({
        msg: error.message,
      });
    }

    res.json(user);
  } catch (err) {
    next(err);
  }
};

const updateProfile = async (req, res, next) => {
  const validationErr = validationResult(req);
  let errors = [];

  if (!validationErr.isEmpty()) {
    errors = validationErr.array();
  }

  if (req.uploadErrs?.length > 0) {
    for (const err of req.uploadErrs) {
      errors.push(err);
    }
  }

  if (errors.length > 0) {
    const err = new BadRequestError('Some fields are invalid.');
    return res.status(err.statusCode).json({
      msg: err.message,
      formErrors: errors,
    });
  }

  let { username, birthday, bio, country } = matchedData(req);
  birthday = birthday ? new Date(birthday) : null;

  const updateData = {
    birthday,
    bio: bio || null,
    country: country || null,
  };

  try {
    const oldAssets = await prisma.profile.findUnique({
      where: { userId: req.user.id },
      select: { avatarId: true, bannerId: true },
    });

    for (const [field, files] of Object.entries(req.files)) {
      const uploadRes = await new Promise((resolve, reject) => {
        const folder =
          field === 'avatar' ? 'msg-app/avatars' : 'msg-app/banners';
        const options = { folder, resource_type: 'image' };

        cloudinary.uploader
          .upload_stream(options, (err, result) => {
            if (err) return reject(err);
            resolve(result);
          })
          .end(files[0].buffer);
      });

      updateData[`${field}Url`] = uploadRes.secure_url;
      updateData[`${field}Id`] = uploadRes.public_id;

      // delete old asset safely
      const oldId = oldAssets?.[`${field}Id`];
      if (oldId) {
        await cloudinary.uploader.destroy(oldId, {
          invalidate: true,
          resource_type: 'image',
        });
      }
    }

    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        username,
        profile: {
          update: updateData,
        },
      },
      omit: { password: true, refreshToken: true },
      include: { profile: true },
    });

    res.json(updatedUser);
  } catch (error) {
    next(error);
  }
};

const updateUserStatus = async (req, res) => {
  const { isOnline } = req.body;

  await prisma.user.update({
    where: { id: req.user.id },
    data: { isOnline },
  });

  res.sendStatus(204);
};

const deleteMe = async (req, res, next) => {
  try {
    const userToDel = await prisma.profile.findUnique({
      where: { userId: req.user.id },
      select: { avatarId: true, bannerId: true },
    });

    const assetsToDel = [userToDel.bannerId, userToDel.avatarId].filter(
      (id) => {
        return !!id;
      },
    );

    if (assetsToDel.length > 0) {
      const del = await cloudinary.api.delete_resources([assetsToDel], {
        invalidate: true,
        resource_type: 'image',
      });
    }

    await prisma.user.delete({
      where: {
        id: req.user.id,
      },
    });

    res.clearCookie('jwt', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    });

    res.sendStatus(204);
  } catch (error) {
    next(error);
  }
};

export default {
  getAllUsers,
  getMe,
  getProfile,
  updateProfile,
  deleteMe,
  updateUserStatus,
  getInTouchdUsers,
};
