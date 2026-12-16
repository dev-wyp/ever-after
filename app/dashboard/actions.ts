"use server";

import { createHash, randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { weddingLocalTimeToIso } from "@/lib/dates";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  createWeddingSchema,
  guestbookSubmissionSchema,
  guestInvitationSchema,
  publicRsvpSubmissionSchema,
  rsvpSubmissionSchema,
  weddingEventSchema,
  weddingDetailsSchema,
  weddingPrivacySchema,
  weddingStorySchema,
  type ActionState,
} from "@/lib/validation";

function formRecord(formData: FormData): Record<string, FormDataEntryValue> {
  return Object.fromEntries(formData.entries());
}

function jsonObject(value: unknown): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return {};
  return value as Record<string, unknown>;
}

async function signedInClient() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();
  if (error) throw new Error("Unable to verify the current user.");
  if (!data.user) redirect("/login");
  return { supabase, user: data.user };
}

export async function createWeddingAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = createWeddingSchema.safeParse(formRecord(formData));
  if (!parsed.success) return { status: "error", code: "validation" };

  const weddingDate = weddingLocalTimeToIso(
    parsed.data.wedding_date,
    parsed.data.timezone,
  );
  if (!weddingDate) return { status: "error", code: "invalid_datetime" };

  const { supabase } = await signedInClient();
  const contentEn = {
    couple_names: parsed.data.couple_names_en,
    invitation: parsed.data.invitation_en,
  };
  const contentMy = {
    couple_names: parsed.data.couple_names_my,
    invitation: parsed.data.invitation_my,
  };
  const { data: weddingId, error } = await supabase.rpc("create_wedding", {
    p_slug: parsed.data.slug,
    p_wedding_date: weddingDate,
    p_timezone: parsed.data.timezone,
    p_content_en: contentEn,
    p_content_my: contentMy,
    p_template_slug: "everlasting-ivory",
  });
  if (error || !weddingId) {
    if (error?.code === "23505") return { status: "error", code: "slug_taken" };
    return { status: "error", code: "create_failed" };
  }
  redirect(`/dashboard/weddings/${weddingId}/details`);
}

export async function updateWeddingDetailsAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = weddingDetailsSchema.safeParse(formRecord(formData));
  if (!parsed.success) return { status: "error", code: "validation" };
  const weddingDate = weddingLocalTimeToIso(
    parsed.data.wedding_date,
    parsed.data.timezone,
  );
  if (!weddingDate) return { status: "error", code: "invalid_datetime" };

  const { supabase } = await signedInClient();
  const { data: current, error: currentError } = await supabase
    .from("weddings")
    .select("content_en, content_my")
    .eq("id", parsed.data.id)
    .maybeSingle();
  if (currentError || !current)
    return { status: "error", code: "wedding_unavailable" };

  const contentEn = {
    ...jsonObject(current.content_en),
    couple_names: parsed.data.couple_names_en,
    invitation: parsed.data.invitation_en,
    family_names: parsed.data.family_names_en,
    family_announcement: parsed.data.family_announcement_en,
    dress_code: parsed.data.dress_code_en,
    gift_information: parsed.data.gift_information_en,
  };
  const contentMy = {
    ...jsonObject(current.content_my),
    couple_names: parsed.data.couple_names_my,
    invitation: parsed.data.invitation_my,
    family_names: parsed.data.family_names_my,
    family_announcement: parsed.data.family_announcement_my,
    dress_code: parsed.data.dress_code_my,
    gift_information: parsed.data.gift_information_my,
  };
  const { error } = await supabase
    .from("weddings")
    .update({
      slug: parsed.data.slug,
      wedding_date: weddingDate,
      timezone: parsed.data.timezone,
      content_en: contentEn,
      content_my: contentMy,
    })
    .eq("id", parsed.data.id);
  if (error) {
    if (error.code === "23505") return { status: "error", code: "slug_taken" };
    return { status: "error", code: "save_failed" };
  }
  return { status: "success", code: "saved" };
}

export async function publishWeddingAction(formData: FormData): Promise<void> {
  const parsed = z
    .object({ wedding_id: z.string().uuid() })
    .safeParse(formRecord(formData));
  if (!parsed.success) throw new Error("Invalid wedding selection.");
  const { supabase } = await signedInClient();
  const { data: wedding, error: readError } = await supabase
    .from("weddings")
    .select("id, slug, content_en, content_my, wedding_date")
    .eq("id", parsed.data.wedding_id)
    .maybeSingle();
  if (readError || !wedding) throw new Error("Wedding is unavailable.");

  const english = jsonObject(wedding.content_en);
  const myanmar = jsonObject(wedding.content_my);
  const isComplete =
    typeof english.couple_names === "string" &&
    english.couple_names.trim().length > 0 &&
    typeof english.invitation === "string" &&
    english.invitation.trim().length > 0 &&
    typeof myanmar.couple_names === "string" &&
    myanmar.couple_names.trim().length > 0 &&
    typeof myanmar.invitation === "string" &&
    myanmar.invitation.trim().length > 0 &&
    wedding.wedding_date !== null;
  if (!isComplete)
    redirect(`/dashboard/weddings/${wedding.id}/details?error=required_fields`);

  const { error } = await supabase
    .from("weddings")
    .update({
      status: "published",
      published_at: new Date().toISOString(),
      is_public: true,
    })
    .eq("id", wedding.id);
  if (error)
    throw new Error(
      "Unable to publish this wedding. Check your wedding permissions.",
    );
  redirect(`/dashboard/weddings/${wedding.id}/preview?published=1`);
}

export async function unpublishWeddingAction(
  formData: FormData,
): Promise<void> {
  const parsed = z
    .object({ wedding_id: z.string().uuid() })
    .safeParse(formRecord(formData));
  if (!parsed.success) throw new Error("Invalid wedding selection.");
  const { supabase } = await signedInClient();
  const { error } = await supabase
    .from("weddings")
    .update({ status: "draft", published_at: null })
    .eq("id", parsed.data.wedding_id);
  if (error) throw new Error("Unable to unpublish this wedding.");
  redirect(
    `/dashboard/weddings/${parsed.data.wedding_id}/preview?unpublished=1`,
  );
}

export async function createGuestInvitationAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = guestInvitationSchema.safeParse(formRecord(formData));
  if (!parsed.success) return { status: "error", code: "validation" };
  const { supabase } = await signedInClient();
  const token = randomBytes(32).toString("base64url");
  const tokenHashHex = createHash("sha256").update(token).digest("hex");
  const { error } = await supabase.rpc("create_guest_invitation", {
    p_wedding_id: parsed.data.wedding_id,
    p_name_en: parsed.data.name_en,
    p_name_my: parsed.data.name_my,
    p_email: parsed.data.email ?? "",
    p_phone: parsed.data.phone,
    p_group_name: parsed.data.group_name,
    p_max_attendees: parsed.data.max_attendees,
    p_token_hash_hex: tokenHashHex,
  });
  if (error) {
    if (error.code === "23505")
      return { status: "error", code: "guest_exists" };
    if (error.message.includes("guest limit"))
      return { status: "error", code: "guest_limit" };
    if (error.message.includes("guest entitlement")) {
      return { status: "error", code: "entitlement_required" };
    }
    return { status: "error", code: "guest_create_failed" };
  }
  const invitePath = `/invite/${token}`;
  const invitationUrl = process.env.NEXT_PUBLIC_SITE_URL
    ? new URL(invitePath, process.env.NEXT_PUBLIC_SITE_URL).toString()
    : invitePath;
  return {
    status: "success",
    code: "invitation_created",
    value: invitationUrl,
  };
}

export async function moderateGuestbookAction(
  formData: FormData,
): Promise<void> {
  const parsed = z
    .object({
      wedding_id: z.string().uuid(),
      message_id: z.string().uuid(),
      moderation_status: z.enum(["approved", "rejected"]),
    })
    .safeParse(formRecord(formData));
  if (!parsed.success) throw new Error("Invalid guestbook moderation request.");
  const { supabase, user } = await signedInClient();
  const { error } = await supabase
    .from("guestbook_messages")
    .update({
      moderation_status: parsed.data.moderation_status,
      moderated_by: user.id,
      moderated_at: new Date().toISOString(),
    })
    .eq("id", parsed.data.message_id)
    .eq("wedding_id", parsed.data.wedding_id);
  if (error) throw new Error("Unable to update this guestbook message.");
  redirect(`/dashboard/weddings/${parsed.data.wedding_id}/guestbook`);
}

export async function saveWeddingEventAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = weddingEventSchema.safeParse(formRecord(formData));
  if (!parsed.success) return { status: "error", code: "validation" };

  const startsAt = weddingLocalTimeToIso(
    parsed.data.starts_at,
    parsed.data.timezone,
  );
  const endsAt = parsed.data.ends_at
    ? weddingLocalTimeToIso(parsed.data.ends_at, parsed.data.timezone)
    : null;
  if (!startsAt || (parsed.data.ends_at && !endsAt)) {
    return { status: "error", code: "invalid_datetime" };
  }

  const { supabase } = await signedInClient();
  const eventValues = {
    title_en: parsed.data.title_en,
    title_my: parsed.data.title_my,
    description_en: parsed.data.description_en,
    description_my: parsed.data.description_my,
    starts_at: startsAt,
    ends_at: endsAt,
    venue_name_en: parsed.data.venue_name_en,
    venue_name_my: parsed.data.venue_name_my,
    address: parsed.data.address,
    directions_url: parsed.data.directions_url,
    sort_order: parsed.data.sort_order,
  };

  const result = parsed.data.event_id
    ? await supabase
        .from("wedding_events")
        .update(eventValues)
        .eq("id", parsed.data.event_id)
        .eq("wedding_id", parsed.data.wedding_id)
        .select("id")
        .maybeSingle()
    : await supabase
        .from("wedding_events")
        .insert({ ...eventValues, wedding_id: parsed.data.wedding_id })
        .select("id")
        .maybeSingle();

  if (result.error) return { status: "error", code: "save_failed" };
  if (!result.data) return { status: "error", code: "wedding_unavailable" };
  return { status: "success", code: "event_saved" };
}

export async function deleteWeddingEventAction(
  formData: FormData,
): Promise<void> {
  const parsed = z
    .object({
      wedding_id: z.string().uuid(),
      event_id: z.string().uuid(),
    })
    .safeParse(formRecord(formData));
  if (!parsed.success) throw new Error("Invalid wedding event selection.");
  const { supabase } = await signedInClient();
  const { data, error } = await supabase
    .from("wedding_events")
    .delete()
    .eq("id", parsed.data.event_id)
    .eq("wedding_id", parsed.data.wedding_id)
    .select("id")
    .maybeSingle();
  if (error || !data) throw new Error("Unable to delete this wedding event.");
  redirect(`/dashboard/weddings/${parsed.data.wedding_id}/events`);
}

export async function saveWeddingStoryAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = weddingStorySchema.safeParse(formRecord(formData));
  if (!parsed.success) return { status: "error", code: "validation" };

  const { supabase } = await signedInClient();
  const { error } = await supabase.from("wedding_sections").upsert(
    {
      wedding_id: parsed.data.wedding_id,
      section_key: "story",
      sort_order: 2,
      is_visible: true,
      content_en: {
        title: parsed.data.story_title_en,
        body: parsed.data.story_body_en,
      },
      content_my: {
        title: parsed.data.story_title_my,
        body: parsed.data.story_body_my,
      },
    },
    { onConflict: "wedding_id,section_key" },
  );
  if (error) return { status: "error", code: "save_failed" };
  return { status: "success", code: "story_saved" };
}

export async function updateWeddingPrivacyAction(
  formData: FormData,
): Promise<void> {
  const parsed = weddingPrivacySchema.safeParse(formRecord(formData));
  if (!parsed.success) throw new Error("Invalid wedding privacy setting.");

  const { supabase } = await signedInClient();
  const { data, error } = await supabase
    .from("wedding_settings")
    .update({
      privacy: parsed.data.privacy,
      updated_at: new Date().toISOString(),
    })
    .eq("wedding_id", parsed.data.wedding_id)
    .select("wedding_id")
    .maybeSingle();
  if (error || !data) {
    throw new Error(
      "Unable to update wedding privacy. Check your wedding permissions.",
    );
  }
  revalidatePath(`/dashboard/weddings/${parsed.data.wedding_id}/settings`);
  redirect(`/dashboard/weddings/${parsed.data.wedding_id}/settings?saved=1`);
}

export async function uploadWeddingMediaAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = z
    .object({
      wedding_id: z.string().uuid(),
      alt_en: z.string().trim().max(240),
      alt_my: z.string().trim().max(240),
    })
    .safeParse(formRecord(formData));
  if (!parsed.success) return { status: "error", code: "validation" };

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { status: "error", code: "file_required" };
  }
  if (file.size > 10 * 1024 * 1024) {
    return { status: "error", code: "file_too_large" };
  }

  const extensionByMimeType: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/avif": "avif",
    "video/mp4": "mp4",
    "video/webm": "webm",
    "audio/mpeg": "mp3",
    "audio/mp4": "m4a",
    "audio/ogg": "ogg",
    "audio/wav": "wav",
    "audio/webm": "webm",
  };
  const extension = extensionByMimeType[file.type];
  if (!extension) return { status: "error", code: "file_type" };
  const isAudio = file.type.startsWith("audio/");
  if (isAudio && !parsed.data.alt_en) {
    return { status: "error", code: "audio_title_required" };
  }

  const { supabase } = await signedInClient();
  const { data: wedding, error: weddingError } = await supabase
    .from("weddings")
    .select("slug")
    .eq("id", parsed.data.wedding_id)
    .maybeSingle();
  if (weddingError || !wedding) {
    return { status: "error", code: "wedding_unavailable" };
  }
  const sectionKey = isAudio ? "music" : "gallery";
  if (isAudio) {
    const { count: musicCount, error: musicCountError } = await supabase
      .from("wedding_media")
      .select("id", { count: "exact", head: true })
      .eq("wedding_id", parsed.data.wedding_id)
      .eq("section_key", "music")
      .eq("media_type", "audio");
    if (musicCountError) {
      return { status: "error", code: "music_check_failed" };
    }
    if ((musicCount ?? 0) >= 6) {
      return { status: "error", code: "music_limit" };
    }
  }

  const storagePath = `${parsed.data.wedding_id}/${randomBytes(16).toString("hex")}.${extension}`;
  const { error: uploadError } = await supabase.storage
    .from("wedding-media")
    .upload(storagePath, file, {
      contentType: file.type,
      cacheControl: "31536000",
      upsert: false,
    });
  if (uploadError) return { status: "error", code: "upload_failed" };

  const { error: insertError } = await supabase.from("wedding_media").insert({
    wedding_id: parsed.data.wedding_id,
    storage_path: storagePath,
    media_type: isAudio
      ? "audio"
      : file.type.startsWith("video/")
        ? "video"
        : "image",
    mime_type: file.type,
    file_size_bytes: file.size,
    alt_en: parsed.data.alt_en,
    alt_my: parsed.data.alt_my,
    section_key: sectionKey,
  });
  if (insertError) {
    const { error: cleanupError } = await supabase.storage
      .from("wedding-media")
      .remove([storagePath]);
    if (cleanupError) {
      throw new Error(
        "Media metadata failed to save and the uploaded file could not be removed.",
      );
    }
    if (isAudio && insertError.code === "23514") {
      return { status: "error", code: "music_limit" };
    }
    return { status: "error", code: "metadata_failed" };
  }

  revalidatePath(`/dashboard/weddings/${parsed.data.wedding_id}/media`);
  revalidatePath(`/w/${wedding.slug}`);
  return { status: "success", code: "media_uploaded" };
}

export async function deleteWeddingMediaAction(
  formData: FormData,
): Promise<void> {
  const parsed = z
    .object({
      wedding_id: z.string().uuid(),
      media_id: z.string().uuid(),
    })
    .safeParse(formRecord(formData));
  if (!parsed.success) throw new Error("Invalid wedding media selection.");

  const { supabase } = await signedInClient();
  const { data: media, error: mediaError } = await supabase
    .from("wedding_media")
    .select("id, storage_path")
    .eq("id", parsed.data.media_id)
    .eq("wedding_id", parsed.data.wedding_id)
    .maybeSingle();
  if (mediaError || !media)
    throw new Error("This wedding media is unavailable.");

  const { error: storageError } = await supabase.storage
    .from("wedding-media")
    .remove([media.storage_path]);
  if (storageError) throw new Error("Unable to remove the media file.");

  const { error: deleteError } = await supabase
    .from("wedding_media")
    .delete()
    .eq("id", media.id)
    .eq("wedding_id", parsed.data.wedding_id);
  if (deleteError)
    throw new Error(
      "The media file was removed, but its record could not be deleted.",
    );
  revalidatePath(`/dashboard/weddings/${parsed.data.wedding_id}/media`);
}

export async function setWeddingMediaCoverAction(
  formData: FormData,
): Promise<void> {
  const parsed = z
    .object({
      wedding_id: z.string().uuid(),
      media_id: z.string().uuid(),
    })
    .safeParse(formRecord(formData));
  if (!parsed.success) throw new Error("Invalid cover image selection.");

  const { supabase } = await signedInClient();
  const { data, error } = await supabase.rpc("set_wedding_media_cover", {
    p_wedding_id: parsed.data.wedding_id,
    p_media_id: parsed.data.media_id,
  });
  if (error || !data) throw new Error("Unable to set this image as the cover.");
  revalidatePath(`/dashboard/weddings/${parsed.data.wedding_id}/media`, "page");
  redirect(`/dashboard/weddings/${parsed.data.wedding_id}/media?cover=1`);
}

export async function selectTemplateAction(formData: FormData): Promise<void> {
  const parsed = z
    .object({
      wedding_id: z.string().uuid(),
      template_id: z.string().uuid(),
    })
    .safeParse(formRecord(formData));
  if (!parsed.success) throw new Error("Invalid template selection.");
  const { supabase } = await signedInClient();
  const { data, error } = await supabase.rpc("select_wedding_template", {
    p_wedding_id: parsed.data.wedding_id,
    p_template_id: parsed.data.template_id,
  });
  if (error?.message.includes("entitlement")) {
    redirect(
      `/dashboard/weddings/${parsed.data.wedding_id}/design?error=plan_required`,
    );
  }
  if (error || !data) throw new Error("Unable to apply this template.");
  redirect(`/dashboard/weddings/${parsed.data.wedding_id}/design?saved=1`);
}

export async function setAccountStatusAction(
  formData: FormData,
): Promise<void> {
  const parsed = z
    .object({
      profile_id: z.string().uuid(),
      account_status: z.enum(["active", "suspended"]),
    })
    .safeParse(formRecord(formData));
  if (!parsed.success) throw new Error("Invalid account status request.");
  const { supabase, user } = await signedInClient();
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("is_platform_admin")
    .eq("id", user.id)
    .maybeSingle();
  if (profileError || !profile?.is_platform_admin) {
    throw new Error("Platform administrator access is required.");
  }
  const { data, error } = await supabase.rpc("admin_set_account_status", {
    p_profile_id: parsed.data.profile_id,
    p_account_status: parsed.data.account_status,
  });
  if (error || !data) {
    throw new Error("Unable to update this customer account.");
  }
  redirect("/admin?updated=account");
}

export async function setTemplateVisibilityAction(
  formData: FormData,
): Promise<void> {
  const parsed = z
    .object({
      template_id: z.string().uuid(),
      is_active: z
        .enum(["true", "false"])
        .transform((value) => value === "true"),
      is_public: z
        .enum(["true", "false"])
        .transform((value) => value === "true"),
    })
    .safeParse(formRecord(formData));
  if (!parsed.success) throw new Error("Invalid template visibility request.");
  const { supabase, user } = await signedInClient();
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("is_platform_admin")
    .eq("id", user.id)
    .maybeSingle();
  if (profileError || !profile?.is_platform_admin) {
    throw new Error("Platform administrator access is required.");
  }
  const { data, error } = await supabase.rpc("admin_set_template_visibility", {
    p_template_id: parsed.data.template_id,
    p_is_active: parsed.data.is_active,
    p_is_public: parsed.data.is_public,
  });
  if (error || !data) {
    if (error?.message.includes("published wedding")) {
      redirect("/admin?error=template_in_use");
    }
    throw new Error(
      "Unable to update this template. It may be assigned to a published wedding.",
    );
  }
  redirect("/admin?updated=template");
}

export async function createSupportTicketAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = z
    .object({
      subject: z.string().trim().min(3).max(160),
      message: z.string().trim().min(1).max(5000),
      wedding_id: z.union([z.literal(""), z.string().uuid()]),
    })
    .safeParse(formRecord(formData));
  if (!parsed.success) return { status: "error", code: "validation" };

  const { supabase } = await signedInClient();
  const { error } = await supabase.rpc("create_support_ticket", {
    p_subject: parsed.data.subject,
    p_message: parsed.data.message,
    p_wedding_id: parsed.data.wedding_id || null,
  });
  if (error) return { status: "error", code: "create_failed" };

  revalidatePath("/dashboard/support");
  revalidatePath("/admin/support");
  return { status: "success", code: "ticket_created" };
}

export async function replySupportTicketAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = z
    .object({
      ticket_id: z.string().uuid(),
      message: z.string().trim().min(1).max(5000),
    })
    .safeParse(formRecord(formData));
  if (!parsed.success) return { status: "error", code: "validation" };

  const { supabase, user } = await signedInClient();
  const { error } = await supabase.from("support_ticket_messages").insert({
    ticket_id: parsed.data.ticket_id,
    author_id: user.id,
    message: parsed.data.message,
  });
  if (error) return { status: "error", code: "reply_failed" };

  revalidatePath("/dashboard/support");
  revalidatePath("/admin/support");
  return { status: "success", code: "reply_sent" };
}

export async function updateSupportTicketStatusAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = z
    .object({
      ticket_id: z.string().uuid(),
      status: z.enum(["open", "in_progress", "resolved"]),
    })
    .safeParse(formRecord(formData));
  if (!parsed.success) return { status: "error", code: "validation" };

  const { supabase } = await signedInClient();
  const { error } = await supabase.rpc("admin_update_support_ticket", {
    p_ticket_id: parsed.data.ticket_id,
    p_status: parsed.data.status,
  });
  if (error) {
    return {
      status: "error",
      code: error.code === "42501" ? "admin_required" : "update_failed",
    };
  }

  revalidatePath("/admin/support");
  revalidatePath("/dashboard/support");
  return { status: "success", code: "status_updated" };
}

export async function updateManualSubscriptionAction(
  formData: FormData,
): Promise<void> {
  const parsed = z
    .object({
      subscription_id: z.string().uuid(),
      plan_id: z.string().uuid(),
      status: z.enum(["manual", "active", "trialing", "past_due", "cancelled"]),
    })
    .safeParse(formRecord(formData));
  if (!parsed.success) throw new Error("Invalid subscription update.");

  const { supabase, user } = await signedInClient();
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("is_platform_admin")
    .eq("id", user.id)
    .maybeSingle();
  if (profileError || !profile?.is_platform_admin) {
    throw new Error("Platform administrator access is required.");
  }
  const { data, error } = await supabase.rpc(
    "admin_update_manual_subscription",
    {
      p_subscription_id: parsed.data.subscription_id,
      p_plan_id: parsed.data.plan_id,
      p_status: parsed.data.status,
    },
  );
  if (error || !data) {
    throw new Error("Unable to update this manual subscription.");
  }
  redirect("/admin?updated=subscription");
}

export async function submitRsvpAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = rsvpSubmissionSchema.safeParse(formRecord(formData));
  if (!parsed.success) return { status: "error", code: "validation" };
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("submit_rsvp", {
    p_token: parsed.data.token,
    p_is_attending: parsed.data.attendance === "yes",
    p_attendee_count: parsed.data.attendee_count,
    p_dietary_notes: parsed.data.dietary_notes,
    p_message: parsed.data.message,
  });
  if (error || !data?.[0]) {
    const code = error?.message.includes("rate limit")
      ? "rate_limited"
      : "invitation_unavailable";
    return { status: "error", code };
  }
  return { status: "success", code: "rsvp_saved" };
}

export async function submitPublicRsvpAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = publicRsvpSubmissionSchema.safeParse(formRecord(formData));
  if (!parsed.success) return { status: "error", code: "validation" };

  const requestHeaders = await headers();
  const address =
    requestHeaders.get("x-real-ip") ||
    requestHeaders.get("x-forwarded-for")?.split(",").at(-1)?.trim() ||
    "unknown";
  const requestHash = createHash("sha256").update(address).digest("hex");
  let supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>;
  try {
    supabase = await createSupabaseServerClient();
  } catch {
    return { status: "error", code: "supabase_unavailable" };
  }
  const { data, error } = await supabase.rpc("submit_public_rsvp", {
    p_slug: parsed.data.slug,
    p_guest_name: parsed.data.guest_name,
    p_is_attending: parsed.data.attendance === "yes",
    p_attendee_count: parsed.data.attendee_count,
    p_request_hash: requestHash,
  });

  if (error || !data?.[0]) {
    const code = error?.message.includes("rate limit")
      ? "rate_limited"
      : error?.message.includes("not configured")
        ? "supabase_unavailable"
        : "invitation_unavailable";
    return { status: "error", code };
  }

  revalidatePath(`/dashboard/weddings/${data[0].wedding_id}/guests`);
  return { status: "success", code: "rsvp_saved", value: data[0].guest_name };
}

export async function submitGuestbookAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = guestbookSubmissionSchema.safeParse(formRecord(formData));
  if (!parsed.success) return { status: "error", code: "validation" };
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("submit_guestbook", {
    p_token: parsed.data.token,
    p_guest_name: parsed.data.guest_name,
    p_message: parsed.data.message,
  });
  if (error || !data?.[0]) {
    const code = error?.message.includes("rate limit")
      ? "rate_limited"
      : "invitation_unavailable";
    return { status: "error", code };
  }
  return { status: "success", code: "guestbook_saved" };
}
