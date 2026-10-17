const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const apiClient = async <T = unknown>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> => {
    const config: RequestInit = {
        ...options,
        credentials: 'include', // Important! Sends httpOnly cookies
        headers: {
            'Content-Type': 'application/json',
            ...options.headers,
        },
    };
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

    if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
    }

    return response.json();
}

