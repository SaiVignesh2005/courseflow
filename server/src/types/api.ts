import type { UserProfile, UserRole } from './user';

export interface ApiErrorResponse {
    message: string;
}

export interface MessageResponse {
    message: string;
}

export interface LoginRequest {
    rollNumber: string;
    password: string;
}

export interface LoginResponse {
    message: string;
    token: string;
    role: UserRole;
}

export interface AuthProfileResponse {
    message: string;
    user: UserProfile;
}

export interface JwtPayload {
    id: string;
    role: UserRole;
}
