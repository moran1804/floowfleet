/** Only The Floow staff may create accounts (also enforced in the database). */
export const isFloowEmail = (email: string) => /^[^\s@]+@floow\.com$/i.test(email.trim());
