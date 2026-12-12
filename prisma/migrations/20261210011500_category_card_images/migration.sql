-- Store each seeded homepage category's local image asset path.
ALTER TABLE "ServiceCategory"
ADD COLUMN "imagePath" TEXT NOT NULL DEFAULT '';
