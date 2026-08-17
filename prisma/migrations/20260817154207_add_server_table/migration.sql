-- CreateEnum
CREATE TYPE "SceneType" AS ENUM ('PHOTO_STUDIO', 'OVERWORLD');

-- CreateEnum
CREATE TYPE "ServerRegion" AS ENUM ('NA', 'EU', 'JP', 'OCE');

-- AlterTable
ALTER TABLE "Scene" ADD COLUMN     "sceneType" "SceneType" NOT NULL DEFAULT 'OVERWORLD',
ADD COLUMN     "serverId" INTEGER;

-- CreateTable
CREATE TABLE "Server" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "dataCenter" TEXT NOT NULL,
    "region" "ServerRegion" NOT NULL,

    CONSTRAINT "Server_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Server_name_key" ON "Server"("name");

-- CreateIndex
CREATE INDEX "Server_region_dataCenter_idx" ON "Server"("region", "dataCenter");

-- CreateIndex
CREATE INDEX "Server_name_idx" ON "Server"("name");

-- AddForeignKey
ALTER TABLE "Scene" ADD CONSTRAINT "Scene_serverId_fkey" FOREIGN KEY ("serverId") REFERENCES "Server"("id") ON DELETE SET NULL ON UPDATE CASCADE;
