-- Migration: Add country column to addresses table

DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'addresses' AND column_name = 'country') THEN
        ALTER TABLE public.addresses ADD COLUMN country text DEFAULT 'India';
    END IF;
END $$;
