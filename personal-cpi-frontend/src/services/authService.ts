const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface LoginResponse {
    token: string;
    expiresIn: number;
}

interface RegisterData {
    email: string;
    password: string;
    username: string;
}

interface LoginData {
    email: string;
    password: string;
}

// Helper function to decode JWT and extract userId
function decodeJWT(token: string): { userId: number } {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
        atob(base64)
            .split('')
            .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
            .join('')
    );
    return JSON.parse(jsonPayload);
}

export const authService = {
    // register new user: 
    register: async (data: RegisterData): Promise<LoginResponse> => { // note of email verificaiton
        const response = await fetch(`${API_BASE_URL}/auth/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });

        if (!response.ok) {
            throw new Error('Registration Failed');
        }

        return response.json();
    },

    login: async (data: LoginData): Promise<LoginResponse> => {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });

        if (!response.ok) {
            const errorBody = await response.text();
            console.error('Login failed:', {
                status: response.status,
                body: errorBody
            });
            throw new Error('Authentication failed. Please check your credentials.');
        }

        const result = await response.json();

        // Decode JWT to extract userId
        const decoded = decodeJWT(result.token);

        // Save for future requests
        localStorage.setItem('jwt_token', result.token);
        localStorage.setItem('user_id', decoded.userId.toString());

        return result;
    },

    logout: () => {
        localStorage.removeItem('jwt_token');
        localStorage.removeItem('user_id');
    },

    // Check if user is logged in
    isAuthenticated: (): boolean => {
        return !!localStorage.getItem('jwt_token');
    },

    // Get current token
    getToken: (): string | null => {
        return localStorage.getItem('jwt_token');
    },

    getId: (): string | null => {
        return localStorage.getItem('user_id');
    }
};
