import { loginSchema, registerSchema } from '../src/features/auth/schemas';

describe('Auth Validation Schemas (Zod)', () => {
  describe('loginSchema', () => {
    it('passes for valid username and password', () => {
      const valid = { username: 'emilys', password: 'emilyspass' };
      const result = loginSchema.safeParse(valid);
      expect(result.success).toBe(true);
    });

    it('fails when username is too short (< 3 characters)', () => {
      const invalid = { username: 'em', password: 'password123' };
      const result = loginSchema.safeParse(invalid);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe(
          'Username must be at least 3 characters'
        );
      }
    });

    it('fails when password is too short (< 4 characters)', () => {
      const invalid = { username: 'validUser', password: '123' };
      const result = loginSchema.safeParse(invalid);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe(
          'Password must be at least 4 characters'
        );
      }
    });
  });

  describe('registerSchema', () => {
    const validRegister = {
      firstName: 'Emily',
      lastName: 'Johnson',
      email: 'emily@example.com',
      username: 'emilys',
      password: 'mypassword123',
      confirmPassword: 'mypassword123',
    };

    it('passes for valid registration details', () => {
      const result = registerSchema.safeParse(validRegister);
      expect(result.success).toBe(true);
    });

    it('fails when passwords do not match', () => {
      const mismatch = {
        ...validRegister,
        confirmPassword: 'differentpassword',
      };
      const result = registerSchema.safeParse(mismatch);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Passwords do not match');
      }
    });

    it('fails for invalid email format', () => {
      const invalidEmail = {
        ...validRegister,
        email: 'not-an-email',
      };
      const result = registerSchema.safeParse(invalidEmail);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Enter a valid email address');
      }
    });

    it('fails when password is shorter than 6 characters', () => {
      const shortPass = {
        ...validRegister,
        password: '12345',
        confirmPassword: '12345',
      };
      const result = registerSchema.safeParse(shortPass);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe(
          'Password must be at least 6 characters'
        );
      }
    });
  });
});
