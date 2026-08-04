/*
  Warnings:

  - Added the required column `type` to the `Tag` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "TagType" AS ENUM ('HOUSING_DISTRICT', 'ZONE', 'DUNGEON', 'ENVIRONMENT');

-- AlterTable
ALTER TABLE "Tag" ADD COLUMN     "type" "TagType" NOT NULL;
