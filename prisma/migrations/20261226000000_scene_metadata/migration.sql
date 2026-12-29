-- AlterTable
ALTER TABLE "Scene" ADD COLUMN     "addressText" TEXT,
ADD COLUMN     "author" TEXT,
ADD COLUMN     "credit" TEXT,
ADD COLUMN     "locationKey" TEXT,
ADD COLUMN     "locationKind" TEXT,
ADD COLUMN     "mapId" TEXT,
ADD COLUMN     "x" DOUBLE PRECISION,
ADD COLUMN     "y" DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "Image" ADD COLUMN     "thumbUrl" TEXT;

-- AlterTable
ALTER TABLE "SceneTag" ADD COLUMN     "label" TEXT;

