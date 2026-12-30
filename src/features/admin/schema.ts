import { z } from "zod";

const password = z.string().min(6, "Use at least 6 characters").max(72, "Use 72 characters or fewer");

export const createUserSchema = z.object({
  full_name: z.string().trim().max(120, "Use 120 characters or fewer"),
  email: z.string().trim().min(1, "Enter an email").email("Enter a valid email address"),
  password,
  role: z.enum(["user", "admin"]),
});
export type CreateUserValues = z.infer<typeof createUserSchema>;

export const passwordSchema = z.object({ password });
export type PasswordValues = z.infer<typeof passwordSchema>;
