import apiClient from "./apiClient";

export const loginUser = (email, password) => {
    return apiClient("/auth/login", { body: { email, password } });
};

export const sendOtpAPI = (email) => {
    return apiClient("/auth/send-otp", { body: { email } });
};

export const registerUser = (userData) => {
    return apiClient("/auth/register", { body: userData });
};

export const forgotPasswordAPI = (email) => {
    return apiClient("/auth/forgot-password", { body: { email } });
};

export const verifyResetOtpAPI = (email, otp) => {
    return apiClient("/auth/verify-reset-otp", { body: { email, otp } });
};

export const resetPasswordAPI = (email, otp, newPassword) => {
    return apiClient("/auth/reset-password", { body: { email, otp, newPassword } });
};
