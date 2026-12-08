// Tipos de las respuestas del servidor (Connect Do API).

export type Me = {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  account_type: "student" | "company";
  company_verified: boolean;
  role: string;
};

export type ApplicationStatus =
  | "new"
  | "reviewed"
  | "contacted"
  | "interview"
  | "selected"
  | "rejected";

export type OfferSummary = {
  id: string;
  title: string;
  type: string;
  modality: string | null;
  location: string | null;
  created_at: string;
  is_closed: boolean;
  applicants: number;
  new_applicants: number;
};

export type CompanyDashboard = {
  company_name: string;
  company_verified: boolean;
  totals: {
    open_offers: number;
    closed_offers: number;
    applicants: number;
    new_last_7_days: number;
    profile_views_7_days: number;
    overdue?: number;
    challenges_to_judge?: number;
    by_status: Record<ApplicationStatus, number>;
  };
  offers: OfferSummary[];
  recent: {
    id: string;
    student_id: string;
    student_name: string;
    publication_id: string;
    publication_title: string;
    status: ApplicationStatus;
    created_at: string;
  }[];
};

export type Interview = {
  status: "proposed" | "confirmed" | "declined" | "cancelled";
  slots: string[];
  starts_at: string | null;
  duration_minutes: number;
  mode: "video" | "in_person" | "phone";
  place: string | null;
  note: string | null;
  // Lo que respondió el estudiante al no poder.
  reply: string | null;
};

export type Application = {
  id: string;
  publication_id: string;
  student_id: string;
  company_id: string;
  status: ApplicationStatus;
  profile_snapshot: Record<string, unknown> | null;
  cv_url: string | null;
  cover_message: string | null;
  created_at: string;
  updated_at: string;
  // Plazo prometido para responder y cuándo se respondió.
  respond_by?: string | null;
  responded_at?: string | null;
  // Compatibilidad con lo que pide la vacante (0 a 100).
  match_percent?: number | null;
  interview?: Interview | null;
  publication?: { id: string; title: string; type?: string } | null;
  student?: {
    id: string;
    first_name: string;
    last_name: string;
    email?: string | null;
    profile_image_base64?: string | null;
  } | null;
};

export type Publication = {
  id: string;
  author_id: string;
  type: string;
  title: string;
  description: string;
  location: string | null;
  modality: string | null;
  visibility: string;
  is_active: boolean;
  is_closed?: boolean;
  skills?: string[];
  response_days?: number | null;
  // Retos.
  deadline_at?: string | null;
  prize?: string | null;
  participants_count?: number;
  image_url?: string | null;
  media_items?: { type: string; url?: string | null; thumbnail_url?: string | null }[];
  created_at: string;
};

export type TalentCard = {
  id: string;
  name: string;
  headline: string | null;
  career: string | null;
  university: string | null;
  academic_level: string | null;
  skills: string[];
  photo: string | null;
  has_applied: boolean;
};

export type ProfileEntry = {
  id: string;
  kind: string;
  title: string;
  organization?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  is_current?: boolean;
  description?: string | null;
};

export type PublicProfile = {
  user_id: string;
  first_name: string;
  last_name: string;
  profile_image_base64: string | null;
  avatar_url: string | null;
  university: string | null;
  academic_level: string | null;
  career: string | null;
  academic_cycle: string | null;
  bio: string | null;
  portfolio_url: string | null;
  skills: string[];
  has_cv: boolean;
  headline: string | null;
  email: string | null;
  phone: string | null;
  is_private: boolean;
  limited?: boolean;
  entries: ProfileEntry[];
  skill_details: { name: string; count: number }[];
  // Retos que ganó.
  badges?: { challenge_id: string | null; title: string; company: string; date: string }[];
  contact_status: string;
  accepts_messages: boolean;
};

export type MyProfile = {
  bio: string | null;
  company_name: string | null;
  company_sector: string | null;
  company_size: string | null;
  company_website: string | null;
  company_location: string | null;
  profile_image_base64: string | null;
  avatar_url?: string | null;
};
