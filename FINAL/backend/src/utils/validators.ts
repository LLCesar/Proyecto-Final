export const validateDPI = (dpi: string): boolean => {
  const cleanDPI = dpi.replace(/\s/g, '');
  return /^\d{13}$/.test(cleanDPI);
};

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePassword = (password: string): boolean => {
  return password.length >= 8;
};

export const validateCollegiateNumber = (number: string): boolean => {
  return /^\d+$/.test(number) && number.length > 0;
};
