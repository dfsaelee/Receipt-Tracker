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
            credentials: 'include', // Important! Sends cookies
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

        // Store user info (but NOT the token - it's in httpOnly cookie!)
        localStorage.setItem('user_id', result.userId.toString());
        if (result.email) {
            localStorage.setItem('user_email', result.email);
        }

        return result;
    },

    logout: async () => {
        try {
            await fetch(`${API_BASE_URL}/auth/logout`, {
                method: 'POST',
                credentials: 'include', // Important! Sends cookies
            });
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            // Clear user info from localStorage
            localStorage.removeItem('user_id');
            localStorage.removeItem('user_email');
        }
    },

    // Check if user is logged in (by checking if we have user info)
    isAuthenticated: (): boolean => {
        return !!localStorage.getItem('user_id');
    },

    getId: (): string | null => {
        return localStorage.getItem('user_id');
    }
};
