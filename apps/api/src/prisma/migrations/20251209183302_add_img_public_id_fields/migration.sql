/*
  Warnings:

  - You are about to drop the column `imageUrls` on the `Message` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Message" DROP COLUMN "imageUrls",
ADD COLUMN     "imageId" TEXT,
ADD COLUMN     "imageUrl" TEXT;

-- AlterTable
ALTER TABLE "Profile" ADD COLUMN     "avatarId" TEXT,
ADD COLUMN     "bannerId" TEXT;
