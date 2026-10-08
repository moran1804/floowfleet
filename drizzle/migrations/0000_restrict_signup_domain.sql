CREATE OR REPLACE FUNCTION public.enforce_floow_email()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.email IS NULL OR lower(NEW.email) NOT LIKE '%@floow.com' THEN
    RAISE EXCEPTION 'Only floow.com email addresses can sign up';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER enforce_floow_email_trg BEFORE INSERT OR UPDATE OF email ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.enforce_floow_email();