import { z } from "zod";

export const signupSchema = z.object({
  first_name: z
    .string()
    .trim()
    .min(2, "First name must be at least 2 characters")
    .regex(/^[A-Za-z]+$/, "First name must contain only letters"),
  last_name: z
    .string()
    .trim()
    .min(1, "Last name is required")
    .regex(/^[A-Za-z]+$/, "Last name must contain only letters"),
  email: z.string().trim().email("Please provide a valid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
  x_handle: z
    .string()
    .trim()
    .regex(/^@[A-Za-z0-9_]{1,15}$/, "Must start with @ and be 1-15 characters")
    .optional()
    .or(z.literal("")),
  insta_handle: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9_.]+$/, "Letters, numbers, underscores, and dots only")
    .optional()
    .or(z.literal("")),
});

export const verifyOtpSchema = z.object({
  email: z.string().trim().email("Invalid email address"),
  otp_code: z.string().regex(/^\d{6}$/, "OTP must be exactly 6 digits"),
});

export const signinSchema = z.object({
  email: z.string().trim().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const updateProfileSchema = z.object({
  profile_photo: z
    .string()
    .trim()
    .url("Profile photo must be a valid URL")
    .optional()
    .or(z.literal("")),
  x_handle: z
    .string()
    .trim()
    .regex(/^@[A-Za-z0-9_]{1,15}$/, "Must start with @ and be 1-15 characters")
    .optional()
    .or(z.literal("")),
  insta_handle: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9_.]+$/, "Letters, numbers, underscores, and dots only")
    .optional()
    .or(z.literal("")),
});

export const ALLOWED_IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".gif"];
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB (matches multer limit)

export function validateImageFile(file: File): string | null {
  const name = file.name.toLowerCase();
  const hasValidExt = ALLOWED_IMAGE_EXTENSIONS.some((ext) => name.endsWith(ext));
  if (!file.type.startsWith("image/") || !hasValidExt) {
    return "Only image files (jpg, jpeg, png, webp, gif) are allowed.";
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return "File exceeds the 5 MB upload limit.";
  }
  return null;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatShortId(id: string): string {
  return id.length > 12 ? `${id.slice(0, 8)}...${id.slice(-4)}` : id;
}

export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}
