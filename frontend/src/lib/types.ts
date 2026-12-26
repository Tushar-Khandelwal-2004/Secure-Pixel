export interface UserProfile {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  profile_photo?: string | null;
  x_handle?: string | null;
  insta_handle?: string | null;
}

export interface SignInResponse {
  message: string;
  accessToken: string;
  user: UserProfile;
}

export interface SignUpResponse {
  message: string;
  user_id: string;
  email: string;
}

export interface MessageResponse {
  message: string;
}

export interface RefreshResponse {
  accessToken: string;
}

export interface UpdateProfileResponse {
  message: string;
  user: UserProfile;
}

export interface ImageUrls {
  original: string | null;
  secured: string | null;
}

export interface ImageItem {
  image_id: string;
  upload_time: string;
  phash: string | null;
  urls: ImageUrls;
}

export interface ImagesListResponse {
  data: ImageItem[];
  pagination: {
    limit: number;
    hasNextPage: boolean;
    nextCursor: string | null;
  };
}

export interface UploadImageResponse {
  message: string;
  image_id: string;
  urls: {
    original: string;
    secured: string;
  };
  ai_metrics: {
    phash: string;
    dimensions: string;
  };
}

export interface DeleteImageResponse {
  message: string;
  image_id: string;
}

export interface CreatorInfo {
  first_name: string;
  last_name: string;
  email: string;
  x_handle: string | null;
  insta_handle: string | null;
}

export interface VectorScore {
  image_id: string;
  score: number;
}

export interface DetectResponse {
  status: number;
  message: string;
  is_own_image?: boolean;
  confidence?: string;
  method?: string;
  match_type?: string;
  matched_image_id?: string;
  original_creator?: CreatorInfo | string | null;
  similarity_score?: number;
  highest_ai_scores?: VectorScore[];
}

export type DetectionOutcomeKind =
  | "own"
  | "duplicate_watermark"
  | "duplicate_phash"
  | "duplicate_vector"
  | "derivative_vector"
  | "unique";

export interface DetectionRecord {
  id: string;
  filename: string;
  timestamp: string;
  outcome: DetectionOutcomeKind;
  message: string;
  method?: string;
  matched_image_id?: string;
  similarity_score?: number;
}

export interface BackendHealth {
  status: string;
  timestamp?: string;
  database?: string;
  redis?: string;
  ai_service?: string;
}
