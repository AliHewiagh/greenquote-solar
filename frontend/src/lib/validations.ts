import { z } from "zod";

// Login schema
export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Please enter a valid email"),
  password: z
    .string()
    .min(1, "Password is required")
    .min(6, "Password must be at least 6 characters"),
});

export type LoginFormData = z.infer<typeof loginSchema>;

// Register schema
export const registerSchema = z
  .object({
    fullName: z
      .string()
      .min(1, "Full name is required")
      .min(2, "Full name must be at least 2 characters"),
    email: z
      .string()
      .min(1, "Email is required")
      .email("Please enter a valid email"),
    password: z
      .string()
      .min(1, "Password is required")
      .min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type RegisterFormData = z.infer<typeof registerSchema>;

// Quote form schema - using string inputs that get coerced to numbers
export const quoteSchema = z.object({
  address: z
    .string()
    .min(1, "Address is required")
    .min(5, "Please enter a complete address"),
  monthlyConsumptionKwh: z
    .string()
    .min(1, "Monthly consumption is required")
    .transform((val) => Number(val))
    .refine(
      (val) => !isNaN(val) && val >= 1,
      "Monthly consumption must be at least 1 kWh",
    )
    .refine(
      (val) => val <= 10000,
      "Monthly consumption cannot exceed 10,000 kWh",
    ),
  systemSizeKw: z
    .string()
    .min(1, "System size is required")
    .transform((val) => Number(val))
    .refine(
      (val) => !isNaN(val) && val >= 1,
      "System size must be at least 1 kW",
    )
    .refine((val) => val <= 50, "System size cannot exceed 50 kW"),
  downPayment: z
    .string()
    .optional()
    .default("0")
    .transform((val) => Number(val || 0))
    .refine(
      (val) => !isNaN(val) && val >= 0,
      "Down payment cannot be negative",
    ),
});

// Input type (what the form actually contains - strings)
export type QuoteFormInput = z.input<typeof quoteSchema>;

// Output type (what we get after validation - numbers)
export type QuoteFormData = z.output<typeof quoteSchema>;
