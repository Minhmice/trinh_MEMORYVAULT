export type MemoryStatus = "draft" | "submitted";
export type MediaType = "image" | "video";
export type UploadStatus = "uploading" | "ready" | "failed";

export type MemoryRow = {
  id: string;
  client_draft_key: string;
  nickname: string | null;
  real_name: string | null;
  class_year: string | null;
  message: string | null;
  tags: string[] | null;
  status: MemoryStatus;
  is_future_locked: boolean;
  unlock_date: string | null;
  created_at: string;
  updated_at: string;
};

export type MediaRow = {
  id: string;
  memory_id: string;
  person_id: string;
  media_type: MediaType;
  media_url: string | null;
  thumbnail_url: string | null;
  storage_path: string;
  upload_status: UploadStatus;
  mime_type: string | null;
  file_size_bytes: number | null;
  uploaded_at: string;
};

export type Database = {
  public: {
    Tables: {
      memories: {
        Row: MemoryRow;
        Insert: {
          id?: string;
          client_draft_key: string;
          nickname?: string | null;
          real_name?: string | null;
          class_year?: string | null;
          message?: string | null;
          tags?: string[] | null;
          status?: MemoryStatus;
          is_future_locked?: boolean;
          unlock_date?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          client_draft_key?: string;
          nickname?: string | null;
          real_name?: string | null;
          class_year?: string | null;
          message?: string | null;
          tags?: string[] | null;
          status?: MemoryStatus;
          is_future_locked?: boolean;
          unlock_date?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      media: {
        Row: MediaRow;
        Insert: {
          id?: string;
          memory_id: string;
          person_id: string;
          media_type: MediaType;
          media_url?: string | null;
          thumbnail_url?: string | null;
          storage_path: string;
          upload_status?: UploadStatus;
          mime_type?: string | null;
          file_size_bytes?: number | null;
          uploaded_at?: string;
        };
        Update: {
          id?: string;
          memory_id?: string;
          person_id?: string;
          media_type?: MediaType;
          media_url?: string | null;
          thumbnail_url?: string | null;
          storage_path?: string;
          upload_status?: UploadStatus;
          mime_type?: string | null;
          file_size_bytes?: number | null;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
