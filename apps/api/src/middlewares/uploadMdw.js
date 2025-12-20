import multer from 'multer';

const uploadStorage = multer.memoryStorage();

const profileFields = [
  { name: 'avatar', maxCount: 1 },
  { name: 'banner', maxCount: 1 },
];

const ONE_MB = 1024 * 1024;

const profileUploader = () => {
  return multer({
    storage: uploadStorage,
    limits: { fileSize: 5 * ONE_MB },
  }).fields(profileFields);
};

const messageUploader = () => {
  return multer({
    storage: uploadStorage,
    limits: { fileSize: 5 * ONE_MB },
  }).array('message-images', 1);
};

export default { messageUploader, profileUploader };
