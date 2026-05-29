-- Migration: Add order_index column to public.arsiv
-- Run this in Supabase SQL Editor or via Supabase CLI after login.

ALTER TABLE public.arsiv
ADD COLUMN IF NOT EXISTS order_index integer DEFAULT 0;

WITH numbered AS (
  SELECT id, ROW_NUMBER() OVER (PARTITION BY category ORDER BY id) - 1 AS rn
  FROM public.arsiv
)
UPDATE public.arsiv a
SET order_index = n.rn
FROM numbered n
WHERE a.id = n.id;

ALTER TABLE public.arsiv
ALTER COLUMN order_index SET NOT NULL;

CREATE INDEX IF NOT EXISTS idx_arsiv_category_order_index ON public.arsiv(category, order_index);
