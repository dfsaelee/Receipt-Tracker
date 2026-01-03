const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const apiClient = async (
    endpoint: string,
    options: RequestInit = {}
): Promise<any> => {
    const token = localStorage.getItem('jwt_token');
    const config: RequestInit = {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer %{token}` }),
            ...options.headers,
        },
    };
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

    if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
    }

    return response.json();
}

