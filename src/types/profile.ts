export const PROFILE_LIMITS = {
  maxNameLength: 80,
  maxBioLength: 240,
  maxImageUrlLength: 2048,
} as const;

export interface ProfileFormValues {
  name: string;
  bio: string;
  imageUrl: string;
}

export interface ProfileData {
  id: string;
  name: string;
  bio: string;
  imageUrl: string;
  createdAt: string;
}

export interface ProfileValidationErrors {
  name?: string;
  bio?: string;
  imageUrl?: string;
  form?: string;
}

export interface ProfileApiSuccessResponse {
  success: true;
  profile: ProfileData;
}

export interface ProfileApiErrorResponse {
  success: false;
  message: string;
  errors?: ProfileValidationErrors;
}
