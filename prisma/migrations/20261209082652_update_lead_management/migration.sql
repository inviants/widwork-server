/*
  Warnings:

  - You are about to drop the column `customerEmail` on the `Lead` table. All the data in the column will be lost.
  - You are about to drop the column `customerPhone` on the `Lead` table. All the data in the column will be lost.
  - You are about to drop the column `location` on the `Lead` table. All the data in the column will be lost.
  - You are about to drop the column `title` on the `Lead` table. All the data in the column will be lost.
  - Added the required column `city` to the `Lead` table without a default value. This is not possible if the table is not empty.
  - Added the required column `interest` to the `Lead` table without a default value. This is not possible if the table is not empty.
  - Added the required column `mobile` to the `Lead` table without a default value. This is not possible if the table is not empty.
  - Added the required column `service` to the `Lead` table without a default value. This is not possible if the table is not empty.
  - Added the required column `source` to the `Lead` table without a default value. This is not possible if the table is not empty.
  - Added the required column `state` to the `Lead` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "LeadAttachmentType" AS ENUM ('DOCUMENT', 'VOICE_NOTE');

-- AlterTable
ALTER TABLE "Lead" DROP COLUMN "customerEmail",
DROP COLUMN "customerPhone",
DROP COLUMN "location",
DROP COLUMN "title",
ADD COLUMN     "address" TEXT,
ADD COLUMN     "alternateMobile" TEXT,
ADD COLUMN     "budget" TEXT,
ADD COLUMN     "businessName" TEXT,
ADD COLUMN     "city" TEXT NOT NULL,
ADD COLUMN     "closingDate" DATE,
ADD COLUMN     "consent" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "email" TEXT,
ADD COLUMN     "interest" TEXT NOT NULL,
ADD COLUMN     "mobile" TEXT NOT NULL,
ADD COLUMN     "notes" TEXT,
ADD COLUMN     "pincode" TEXT,
ADD COLUMN     "service" TEXT NOT NULL,
ADD COLUMN     "source" TEXT NOT NULL,
ADD COLUMN     "state" TEXT NOT NULL,
ADD COLUMN     "whatsapp" TEXT,
ALTER COLUMN "description" DROP NOT NULL;

-- CreateTable
CREATE TABLE "LeadAttachment" (
    "id" UUID NOT NULL,
    "leadId" UUID NOT NULL,
    "fileName" TEXT NOT NULL,
    "filePath" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL,
    "fileCategory" "LeadAttachmentType" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LeadAttachment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LeadAttachment_leadId_idx" ON "LeadAttachment"("leadId");

-- CreateIndex
CREATE INDEX "Lead_mobile_idx" ON "Lead"("mobile");

-- AddForeignKey
ALTER TABLE "LeadAttachment" ADD CONSTRAINT "LeadAttachment_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "Lead"("id") ON DELETE CASCADE ON UPDATE CASCADE;
