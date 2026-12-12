-- Add editable content and ordering for the homepage service category cards.
ALTER TABLE "ServiceCategory"
ADD COLUMN "highlights" TEXT NOT NULL DEFAULT '',
ADD COLUMN "iconKey" TEXT NOT NULL DEFAULT 'layers',
ADD COLUMN "sortOrder" INTEGER NOT NULL DEFAULT 0;
