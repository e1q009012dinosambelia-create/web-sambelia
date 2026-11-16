-- CreateTable
CREATE TABLE "Setting" (
    "key" TEXT NOT NULL,
    "value" JSONB NOT NULL DEFAULT '{}',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Setting_pkey" PRIMARY KEY ("key")
);

-- Tutup akses API publik Supabase ke tabel ini (website tetap bisa membaca/menulis)
ALTER TABLE "Setting" ENABLE ROW LEVEL SECURITY;
