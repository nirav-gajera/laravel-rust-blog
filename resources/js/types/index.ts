export interface User {
    id: number;
    name: string;
    email: string;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
}

export interface Post {
    id: number;
    user_id: number;
    title: string;
    body: string;
    published: boolean;
    created_at: string;
    updated_at: string;
    user?: User | null;
}

export interface Comment {
    id: number;
    post_id: number;
    user_id: number;
    body: string;
    created_at: string;
    updated_at: string;
    user?: User | null;
}

export interface SharedProps {
    name: string;
    auth: {
        user: User | null;
    };
    status?: string | null;
    [key: string]: unknown;
}
