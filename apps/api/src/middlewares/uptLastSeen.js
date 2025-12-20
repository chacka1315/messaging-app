import prisma from '../prisma/prisma.js';

const uptLastSeen = async (req, res, next) => {
  const compareDate = new Date(new Date().getTime() - 1000 * 60 * 5);
  await prisma.user.updateMany({
    data: { lastSeen: new Date() },
    where: {
      id: req.user.id,
      lastSeen: { lt: compareDate },
    },
  });
  next();
};

export default uptLastSeen;
