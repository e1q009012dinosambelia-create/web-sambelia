-- AlterTable: terjemahan bahasa Inggris
ALTER TABLE "Destination" ADD COLUMN "en" JSONB NOT NULL DEFAULT '{}';
ALTER TABLE "Village" ADD COLUMN "en" JSONB NOT NULL DEFAULT '{}';

-- AlterTable: detail paket (tidak termasuk, kapasitas grup) + terjemahan
ALTER TABLE "Package" ADD COLUMN "excludes" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "groupSize" TEXT,
ADD COLUMN "en" JSONB NOT NULL DEFAULT '{}';
