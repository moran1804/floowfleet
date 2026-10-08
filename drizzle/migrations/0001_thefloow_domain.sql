CREATE OR REPLACE FUNCTION public.enforce_floow_email()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.email IS NULL OR lower(NEW.email) NOT LIKE '%@thefloow.com' THEN
    RAISE EXCEPTION 'Only thefloow.com email addresses can sign up';
  END IF;
  RETURN NEW;
END $$;