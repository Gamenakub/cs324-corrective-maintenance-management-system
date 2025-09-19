export const verifyRecaptcha = async (token: string) => {
  if (!token) {
    return { success: false, message: 'No token provided' };
  }

  const secretKey = process.env.RECAPTCHA_SECRET_KEY;
  const url = 'https://www.google.com/recaptcha/api/siteverify';

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: `secret=${secretKey}&response=${token}`,
    });

    const data = await response.json();
    console.log('Google Captcha Response:', data);

    if (data.success) {
      return { success: true };
    } else {
      return {
        success: false,
        message: 'Invalid captcha',
        errors: data['error-codes'],
      };
    }
  } catch (error) {
    console.error('Captcha verification error:', error);
    return { success: false, message: 'Captcha verification error' };
  }
};
