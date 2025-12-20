import { matchedData, validationResult } from 'express-validator';
import prisma from '../prisma/prisma.js';
import cloudinary from '../config/cloudinary.js';
import {
  NotFoundError,
  BadRequestError,
  ForbiddenError,
} from '../errors/CustomErrors.js';

const createMessage = async (req, res, next) => {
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
    const err = new BadRequestError('Invalid message content');
    return res.status(err.statusCode).json({
      msg: err.message,
      formErrors: errors,
    });
  }

  const { content } = matchedData(req);
  let messageData = { content: content || null };

  if (req.files.length === 0 && !content) {
    const err = new BadRequestError('Cannot create message without content.');
    return res.status(err.statusCode).json({ msg: err.message });
  }

  try {
    //Check if recipient exists
    const recipient = await prisma.user.findUnique({
      where: { id: req.recipientId },
    });
    if (!recipient) {
      const error = new NotFoundError('The recipient does not exist.');
      return res.status(error.statusCode).json({ msg: error.message });
    }

    if (req.files.length > 0) {
      const uploadResult = await new Promise((resolve, reject) => {
        const options = {
          resource_type: 'image',
          folder: 'msg-app/images',
        };

        cloudinary.uploader
          .upload_stream(options, (err, results) => {
            if (err) return reject(err);
            resolve(results);
          })
          .end(req.files[0].buffer);
      });

      messageData.imageUrl = uploadResult.secure_url;
      messageData.imageId = uploadResult.public_id;
    }

    const message = await prisma.message.create({
      data: {
        ...messageData,
        recipientId: recipient.id,
        senderId: req.user.id,
      },
    });

    res.status(201).json(message);
  } catch (error) {
    next(error);
  }
};

const getConversation = async (req, res, next) => {
  try {
    const messages = await prisma.message.findMany({
      where: {
        OR: [
          {
            recipientId: req.recipientId,
            senderId: req.user.id,
          },
          {
            recipientId: req.user.id,
            senderId: req.recipientId,
          },
        ],
      },
      orderBy: { createdAt: 'asc' },
    });

    res.json(messages);
  } catch (error) {
    next(error);
  }
};

const updateMessage = async (req, res, next) => {
  const { content } = matchedData(req);

  try {
    const messageToUpdate = await prisma.message.findUnique({
      where: { id: req.messageId },
    });

    if (!messageToUpdate || messageToUpdate.senderId !== req.user.id) {
      const error = new ForbiddenError('Unauthorized to update.');
      return res.status(error.statusCode).json({ msg: error.message });
    }

    const updatedMessage = await prisma.message.update({
      where: { id: req.messageId },
      data: { content: content || null },
    });

    res.json(updatedMessage);
  } catch (error) {
    next(error);
  }
};

const deleteMessage = async (req, res, next) => {
  try {
    const messageToDelete = await prisma.message.findUnique({
      where: { id: req.messageId },
    });

    if (!messageToDelete || messageToDelete.senderId !== req.user.id) {
      const error = new ForbiddenError('Unauthorized to delete.');
      return res.status(error.statusCode).json({ msg: error.message });
    }

    if (messageToDelete?.imageId) {
      await cloudinary.uploader.destroy(messageToDelete.imageId, {
        resource_type: 'image',
        invalidate: true,
      });
    }

    await prisma.message.delete({
      where: { id: req.messageId },
    });

    res.sendStatus(204);
  } catch (error) {
    next(error);
  }
};

export default {
  createMessage,
  updateMessage,
  deleteMessage,
  getConversation,
};
