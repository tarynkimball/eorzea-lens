/*
  Warnings:

  - You are about to drop the column `type` on the `Tag` table. All the data in the column will be lost.
  - Added the required column `locationId` to the `Scene` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "LocationCategory" AS ENUM ('ZONE', 'HOUSING_DISTRICT', 'CITY', 'DUNGEON', 'RAID');

-- CreateEnum
CREATE TYPE "Expansion" AS ENUM ('ARR', 'HEAVENSWARD', 'STORMBLOOD', 'SHADOWBRINGERS', 'ENDWALKER', 'DAWNTRAIL');

-- AlterTable
ALTER TABLE "Scene" ADD COLUMN     "locationId" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "Tag" DROP COLUMN "type";

-- DropEnum
DROP TYPE "TagType";

-- CreateTable
CREATE TABLE "Location" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "category" "LocationCategory" NOT NULL,
    "expansion" "Expansion" NOT NULL,

    CONSTRAINT "Location_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Location_name_key" ON "Location"("name");

-- AddForeignKey
ALTER TABLE "Scene" ADD CONSTRAINT "Scene_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
