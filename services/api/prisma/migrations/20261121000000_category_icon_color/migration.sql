-- Add icon and color columns to Category, seeded with lucide icon keys and
-- the palette previously hardcoded in the frontend/core.
CREATE TYPE "CategoryIcon" AS ENUM (
  'ShoppingCart',
  'Car',
  'Clapperboard',
  'Pill',
  'Smartphone',
  'GraduationCap',
  'House',
  'Pin',
  'Wallet',
  'Laptop',
  'Tag'
);

ALTER TABLE "Category" ADD COLUMN "icon" "CategoryIcon" NOT NULL DEFAULT 'Tag';
ALTER TABLE "Category" ADD COLUMN "color" TEXT NOT NULL DEFAULT '#a8a29e';

-- Backfill existing rows by name (categories are seeded from a fixed list).
UPDATE "Category" SET
  "icon" = (CASE "name"
    WHEN 'Alimentación' THEN 'ShoppingCart'
    WHEN 'Transporte' THEN 'Car'
    WHEN 'Entretenimiento' THEN 'Clapperboard'
    WHEN 'Salud' THEN 'Pill'
    WHEN 'Servicios' THEN 'Smartphone'
    WHEN 'Educación' THEN 'GraduationCap'
    WHEN 'Hogar' THEN 'House'
    WHEN 'Otros' THEN 'Pin'
    WHEN 'Salario' THEN 'Wallet'
    WHEN 'Freelance' THEN 'Laptop'
    ELSE 'Tag'
  END)::"CategoryIcon",
  "color" = CASE "name"
    WHEN 'Alimentación' THEN '#14b8a6'
    WHEN 'Transporte' THEN '#f97316'
    WHEN 'Entretenimiento' THEN '#8b5cf6'
    WHEN 'Salud' THEN '#f43f5e'
    WHEN 'Servicios' THEN '#f59e0b'
    WHEN 'Educación' THEN '#10b981'
    WHEN 'Hogar' THEN '#3b82f6'
    WHEN 'Otros' THEN '#a8a29e'
    WHEN 'Salario' THEN '#10b981'
    WHEN 'Freelance' THEN '#14b8a6'
    ELSE '#a8a29e'
  END
WHERE "name" IN (
  'Alimentación', 'Transporte', 'Entretenimiento', 'Salud', 'Servicios',
  'Educación', 'Hogar', 'Otros', 'Salario', 'Freelance'
);
