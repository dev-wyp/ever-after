import { z } from "zod";

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3)
  .max(80)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Use lowercase letters, numbers, and hyphens.",
  );

export const emailSchema = z.string().trim().email().max(320);
export const invitationTokenSchema = z
  .string()
  .min(32)
  .max(128)
  .regex(/^[A-Za-z0-9_-]+$/);

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(8).max(128),
});

export const registerSchema = loginSchema.extend({
  full_name: z.string().trim().min(1).max(120),
  preferred_language: z.enum(["en", "my"]),
});

const localWeddingDateSchema = z
  .string()
  .regex(
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/,
    "Enter a valid wedding date and time.",
  );

export const weddingDetailsSchema = z.object({
  id: z.string().uuid(),
  slug: slugSchema,
  wedding_date: localWeddingDateSchema,
  timezone: z.string().trim().min(1).max(80),
  couple_names_en: z.string().trim().min(1).max(160),
  couple_names_my: z.string().trim().min(1).max(160),
  invitation_en: z.string().trim().min(1).max(2000),
  invitation_my: z.string().trim().min(1).max(2000),
  family_names_en: z.string().trim().max(300).optional().default(""),
  family_names_my: z.string().trim().max(300).optional().default(""),
  family_announcement_en: z.string().trim().max(1200).optional().default(""),
  family_announcement_my: z.string().trim().max(1200).optional().default(""),
  dress_code_en: z.string().trim().max(600).optional().default(""),
  dress_code_my: z.string().trim().max(600).optional().default(""),
  gift_information_en: z.string().trim().max(1200).optional().default(""),
  gift_information_my: z.string().trim().max(1200).optional().default(""),
});

export const createWeddingSchema = z.object({
  slug: slugSchema,
  wedding_date: localWeddingDateSchema,
  timezone: z.string().trim().min(1).max(80),
  couple_names_en: z.string().trim().min(1).max(160),
  couple_names_my: z.string().trim().min(1).max(160),
  invitation_en: z.string().trim().min(1).max(2000),
  invitation_my: z.string().trim().min(1).max(2000),
});

export const rsvpSubmissionSchema = z
  .object({
    token: invitationTokenSchema,
    attendance: z.enum(["yes", "no"]),
    attendee_count: z.coerce.number().int().min(0).max(20),
    dietary_notes: z.string().trim().max(500),
    message: z.string().trim().max(1000),
  })
  .superRefine((value, context) => {
    if (value.attendance === "yes" && value.attendee_count < 1) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["attendee_count"],
        message: "Choose at least one attendee.",
      });
    }
    if (value.attendance === "no" && value.attendee_count !== 0) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["attendee_count"],
        message: "Declined invitations must have zero attendees.",
      });
    }
  });

export const publicRsvpSubmissionSchema = z
  .object({
    slug: slugSchema,
    guest_name: z.string().trim().min(1).max(120),
    attendance: z.enum(["yes", "no"]),
    attendee_count: z.coerce.number().int().min(0).max(20),
  })
  .superRefine((value, context) => {
    if (value.attendance === "yes" && value.attendee_count < 1) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["attendee_count"],
        message: "Choose at least one attendee.",
      });
    }
    if (value.attendance === "no" && value.attendee_count !== 0) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["attendee_count"],
        message: "Declined invitations must have zero attendees.",
      });
    }
  });

export const guestbookSubmissionSchema = z.object({
  token: invitationTokenSchema,
  guest_name: z.string().trim().min(1).max(120),
  message: z.string().trim().min(1).max(1200),
});

export const guestInvitationSchema = z.object({
  wedding_id: z.string().uuid(),
  name_en: z.string().trim().min(1).max(120),
  name_my: z.string().trim().max(120),
  email: z.union([z.literal(""), emailSchema]).optional(),
  phone: z.string().trim().max(40),
  group_name: z.string().trim().max(80),
  max_attendees: z.coerce.number().int().min(1).max(20),
});

const localEventDateSchema = z
  .string()
  .regex(
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/,
    "Enter a valid event date and time.",
  );

export const weddingEventSchema = z
  .object({
    wedding_id: z.string().uuid(),
    event_id: z.union([z.literal(""), z.string().uuid()]).optional(),
    timezone: z.string().trim().min(1).max(80),
    title_en: z.string().trim().min(1).max(120),
    title_my: z.string().trim().max(120),
    description_en: z.string().trim().max(1200),
    description_my: z.string().trim().max(1200),
    starts_at: localEventDateSchema,
    ends_at: z.union([z.literal(""), localEventDateSchema]).optional(),
    venue_name_en: z.string().trim().max(160),
    venue_name_my: z.string().trim().max(160),
    address: z.string().trim().max(500),
    directions_url: z
      .string()
      .trim()
      .max(2048)
      .refine((value) => {
        if (!value) return true;
        try {
          return new URL(value).protocol === "https:";
        } catch {
          return false;
        }
      }),
    sort_order: z.coerce.number().int().min(0).max(1000),
  })
  .superRefine((value, context) => {
    if (value.ends_at && value.ends_at < value.starts_at) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["ends_at"],
        message: "The end time must be after the start time.",
      });
    }
  });

export const weddingStorySchema = z.object({
  wedding_id: z.string().uuid(),
  story_title_en: z.string().trim().min(1).max(160),
  story_title_my: z.string().trim().min(1).max(160),
  story_body_en: z.string().trim().min(1).max(3000),
  story_body_my: z.string().trim().min(1).max(3000),
});

export const weddingPrivacySchema = z.object({
  wedding_id: z.string().uuid(),
  privacy: z.enum(["public", "invite_only"]),
});

export const themeConfigSchema = z.object({
  palette: z.enum([
    "ivory",
    "garden",
    "cinema",
    "blush",
    "midnight",
    "heritage",
    "ribbon",
    "silk",
  ]),
  motion: z.enum(["classic", "organic", "cinematic"]),
  font: z.enum(["editorial", "romantic"]),
});

export type ThemeConfig = z.infer<typeof themeConfigSchema>;

export type ActionState = {
  status: "idle" | "error" | "success";
  code?: string;
  value?: string;
};
