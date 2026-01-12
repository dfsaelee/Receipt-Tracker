export interface PasswordStrength {
    valid: boolean;
    score: number; // 0-5
    errors: string[];
}

export const validatePassword = (password: string): PasswordStrength => {
    const errors: string[] = [];
    let score = 0;

    if (password.length < 8) {
        errors.push("At least 8 characters required");
    } else {
        score++;
    }

    if (!/[A-Z]/.test(password)) {
        errors.push("Include at least one uppercase letter");
    } else {
        score++;
    }

    if (!/[a-z]/.test(password)) {
        errors.push("Include at least one lowercase letter");
    } else {
        score++;
    }

    if (!/[0-9]/.test(password)) {
        errors.push("Include at least one number");
    } else {
        score++;
    }

    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
        errors.push("Include at least one special character (!@#$%^&*)");
    } else {
        score++;
    }

    if (password.length >= 12) {
        score++; // Bonus for length
    }

    return {
        valid: errors.length === 0,
        score,
        errors
    };
};

export const getPasswordStrengthLabel = (score: number): string => {
    if (score <= 1) return "Very Weak";
    if (score === 2) return "Weak";
    if (score === 3) return "Fair";
    if (score === 4) return "Good";
    if (score === 5) return "Strong";
    return "Very Strong";
};

export const getPasswordStrengthColor = (score: number): string => {
    if (score <= 1) return "red";
    if (score === 2) return "orange";
    if (score === 3) return "yellow";
    if (score === 4) return "blue";
    return "green";
};
