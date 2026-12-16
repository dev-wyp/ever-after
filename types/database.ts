export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type Table<Row, Insert = Partial<Row>, Update = Partial<Row>> = {
  Row: Row & Record<string, unknown>;
  Insert: Insert & Record<string, unknown>;
  Update: Update & Record<string, unknown>;
  Relationships: [];
};

export type ProfileRow = {
  id: string;
  full_name: string;
  preferred_language: "en" | "my";
  account_status: "active" | "suspended";
  is_platform_admin: boolean;
  created_at: string;
  updated_at: string;
};

export type WeddingRow = {
  id: string;
  owner_id: string;
  template_id: string | null;
  slug: string;
  status: "draft" | "published" | "archived";
  is_public: boolean;
  wedding_date: string | null;
  timezone: string;
  content_en: Json;
  content_my: Json;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

export type GuestRow = {
  id: string;
  wedding_id: string;
  name_en: string;
  name_my: string;
  email: string | null;
  phone: string | null;
  group_name: string;
  max_attendees: number;
  invitation_status: "pending" | "sent" | "opened";
  created_at: string;
  updated_at: string;
};

export type WeddingEventRow = {
  id: string;
  wedding_id: string;
  title_en: string;
  title_my: string;
  description_en: string;
  description_my: string;
  starts_at: string;
  ends_at: string | null;
  venue_name_en: string;
  venue_name_my: string;
  address: string;
  directions_url: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type WeddingMediaRow = {
  id: string;
  wedding_id: string;
  storage_path: string;
  media_type: "image" | "video" | "audio";
  mime_type: string;
  file_size_bytes: number;
  alt_en: string;
  alt_my: string;
  section_key: string;
  sort_order: number;
  is_cover: boolean;
  created_at: string;
  updated_at: string;
};

type ProfileInsert = Pick<ProfileRow, "id"> & Partial<ProfileRow>;
type WeddingInsert = Pick<WeddingRow, "owner_id" | "slug"> &
  Partial<WeddingRow>;
type GuestInsert = Pick<GuestRow, "wedding_id" | "name_en"> & Partial<GuestRow>;

export type Database = {
  __InternalSupabase: { PostgrestVersion: "12" };
  public: {
    Tables: {
      profiles: Table<ProfileRow, ProfileInsert>;
      templates: Table<{
        id: string;
        slug: string;
        name: string;
        description: string;
        theme_config: Json;
        is_system: boolean;
        is_active: boolean;
        is_public: boolean;
        created_at: string;
        updated_at: string;
      }>;
      weddings: Table<WeddingRow, WeddingInsert>;
      wedding_members: Table<{
        wedding_id: string;
        profile_id: string;
        member_role: "owner" | "editor" | "viewer";
        created_at: string;
      }>;
      wedding_settings: Table<{
        wedding_id: string;
        settings: Json;
        privacy: "public" | "invite_only";
        created_at: string;
        updated_at: string;
      }>;
      wedding_sections: Table<{
        id: string;
        wedding_id: string;
        section_key: string;
        sort_order: number;
        is_visible: boolean;
        content_en: Json;
        content_my: Json;
        created_at: string;
        updated_at: string;
      }>;
      wedding_events: Table<WeddingEventRow>;
      wedding_media: Table<WeddingMediaRow>;
      guests: Table<GuestRow, GuestInsert>;
      guest_invitation_tokens: Table<{
        id: string;
        wedding_id: string;
        guest_id: string;
        token_hash: string;
        expires_at: string | null;
        revoked_at: string | null;
        created_at: string;
      }>;
      rsvp_responses: Table<{
        id: string;
        wedding_id: string;
        guest_id: string;
        is_attending: boolean;
        attendee_count: number;
        dietary_notes: string;
        message: string;
        responded_at: string;
        created_at: string;
        updated_at: string;
      }>;
      guestbook_messages: Table<{
        id: string;
        wedding_id: string;
        guest_id: string | null;
        guest_name: string;
        message: string;
        moderation_status: "pending" | "approved" | "rejected";
        moderated_by: string | null;
        moderated_at: string | null;
        created_at: string;
      }>;
      subscription_plans: Table<{
        id: string;
        slug: string;
        name: string;
        description: string;
        price_cents: number;
        currency: string;
        entitlements: Json;
        is_active: boolean;
        created_at: string;
        updated_at: string;
      }>;
      subscriptions: Table<{
        id: string;
        wedding_id: string;
        plan_id: string;
        status: "manual" | "trialing" | "active" | "past_due" | "cancelled";
        provider: "manual" | "stripe";
        provider_reference: string | null;
        starts_at: string;
        ends_at: string | null;
        created_by: string | null;
        created_at: string;
        updated_at: string;
      }>;
      custom_domains: Table<{
        id: string;
        wedding_id: string;
        domain_name: string;
        verification_token: string;
        verified_at: string | null;
        created_at: string;
        updated_at: string;
      }>;
      audit_logs: Table<{
        id: number;
        actor_id: string | null;
        wedding_id: string | null;
        action: string;
        target_type: string;
        target_id: string | null;
        details: Json;
        created_at: string;
      }>;
      support_tickets: Table<{
        id: string;
        created_by: string;
        wedding_id: string | null;
        subject: string;
        status: "open" | "in_progress" | "resolved";
        created_at: string;
        updated_at: string;
      }>;
      support_ticket_messages: Table<{
        id: string;
        ticket_id: string;
        author_id: string;
        message: string;
        created_at: string;
      }>;
      public_submission_limits: Table<{
        token_hash: string;
        action: "rsvp" | "guestbook";
        window_started_at: string;
        request_count: number;
      }>;
    };
    Views: Record<string, never>;
    Functions: {
      create_wedding: {
        Args: {
          p_slug: string;
          p_wedding_date: string;
          p_timezone: string;
          p_content_en: Json;
          p_content_my: Json;
          p_template_slug: string;
        } & Record<string, unknown>;
        Returns: string;
      };
      create_guest_invitation: {
        Args: {
          p_wedding_id: string;
          p_name_en: string;
          p_name_my: string;
          p_email: string;
          p_phone: string;
          p_group_name: string;
          p_max_attendees: number;
          p_token_hash_hex: string;
        } & Record<string, unknown>;
        Returns: string;
      };
      create_support_ticket: {
        Args: {
          p_subject: string;
          p_message: string;
          p_wedding_id?: string | null;
        } & Record<string, unknown>;
        Returns: string;
      };
      admin_update_support_ticket: {
        Args: {
          p_ticket_id: string;
          p_status: "open" | "in_progress" | "resolved";
        } & Record<string, unknown>;
        Returns: boolean;
      };
      admin_update_manual_subscription: {
        Args: {
          p_subscription_id: string;
          p_plan_id: string;
          p_status: "manual" | "active" | "trialing" | "past_due" | "cancelled";
        } & Record<string, unknown>;
        Returns: boolean;
      };
      admin_set_account_status: {
        Args: {
          p_profile_id: string;
          p_account_status: "active" | "suspended";
        } & Record<string, unknown>;
        Returns: boolean;
      };
      admin_set_template_visibility: {
        Args: {
          p_template_id: string;
          p_is_active: boolean;
          p_is_public: boolean;
        } & Record<string, unknown>;
        Returns: boolean;
      };
      select_wedding_template: {
        Args: { p_wedding_id: string; p_template_id: string } & Record<
          string,
          unknown
        >;
        Returns: boolean;
      };
      set_wedding_media_cover: {
        Args: { p_wedding_id: string; p_media_id: string } & Record<
          string,
          unknown
        >;
        Returns: boolean;
      };
      resolve_invitation: {
        Args: { p_token: string } & Record<string, unknown>;
        Returns: Array<{
          wedding_slug: string;
          guest_name_en: string;
          guest_name_my: string;
          wedding_title_en: string;
          wedding_title_my: string;
          content_en: Json;
          content_my: Json;
          wedding_date: string | null;
          timezone: string;
          template_slug: string | null;
          theme_config: Json;
          max_attendees: number;
        }>;
      };
      submit_rsvp: {
        Args: {
          p_token: string;
          p_is_attending: boolean;
          p_attendee_count: number;
          p_dietary_notes?: string;
          p_message?: string;
        } & Record<string, unknown>;
        Returns: Array<{
          wedding_slug: string;
          guest_name_en: string;
          guest_name_my: string;
        }>;
      };
      submit_public_rsvp: {
        Args: {
          p_slug: string;
          p_guest_name: string;
          p_is_attending: boolean;
          p_attendee_count: number;
          p_request_hash: string;
        } & Record<string, unknown>;
        Returns: Array<{ wedding_id: string; guest_name: string }>;
      };
      submit_guestbook: {
        Args: {
          p_token: string;
          p_guest_name: string;
          p_message: string;
        } & Record<string, unknown>;
        Returns: Array<{ wedding_slug: string; moderation_status: string }>;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
