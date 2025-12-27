export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePassword = (password: string): boolean => {
  return password.length >= 6;
};

export const validateUserId = (userId: string): boolean => {
  return userId.length >= 3 && /^[a-zA-Z0-9_]+$/.test(userId);
};

export const validateName = (name: string): boolean => {
  return name.trim().length >= 2;
};

export const validatePrompt = (prompt: string): boolean => {
  return prompt.trim().length >= 10;
};

export const validateNumQuestions = (num: number): boolean => {
  return num > 0 && num <= 20;
};

export interface ValidationError {
  field: string;
  message: string;
}

export const validateSignupForm = (
  name: string,
  userId: string,
  email: string,
  password: string
): ValidationError[] => {
  const errors: ValidationError[] = [];

  if (!validateName(name)) {
    errors.push({ field: 'name', message: 'Name must be at least 2 characters long' });
  }

  if (!validateUserId(userId)) {
    errors.push({ field: 'userId', message: 'User ID must be at least 3 characters and contain only letters, numbers, and underscores' });
  }

  if (!validateEmail(email)) {
    errors.push({ field: 'email', message: 'Please enter a valid email address' });
  }

  if (!validatePassword(password)) {
    errors.push({ field: 'password', message: 'Password must be at least 6 characters long' });
  }

  return errors;
};

export const validateLoginForm = (email: string, password: string): ValidationError[] => {
  const errors: ValidationError[] = [];

  if (!validateEmail(email)) {
    errors.push({ field: 'email', message: 'Please enter a valid email address' });
  }

  if (!password.trim()) {
    errors.push({ field: 'password', message: 'Password is required' });
  }

  return errors;
};