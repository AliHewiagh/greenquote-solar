import { loginSchema, registerSchema, quoteSchema } from './validations';

describe('validations', () => {
  describe('loginSchema', () => {
    it('should validate valid login credentials', () => {
      const result = loginSchema.safeParse({
        email: 'test@example.com',
        password: 'password123',
      });
      expect(result.success).toBe(true);
    });

    it('should reject empty email', () => {
      const result = loginSchema.safeParse({
        email: '',
        password: 'password123',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Email is required');
      }
    });

    it('should reject invalid email format', () => {
      const result = loginSchema.safeParse({
        email: 'not-an-email',
        password: 'password123',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Please enter a valid email');
      }
    });

    it('should reject short password', () => {
      const result = loginSchema.safeParse({
        email: 'test@example.com',
        password: '12345',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Password must be at least 6 characters');
      }
    });

    it('should reject empty password', () => {
      const result = loginSchema.safeParse({
        email: 'test@example.com',
        password: '',
      });
      expect(result.success).toBe(false);
    });
  });

  describe('registerSchema', () => {
    const validData = {
      fullName: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
      confirmPassword: 'password123',
    };

    it('should validate valid registration data', () => {
      const result = registerSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should reject short full name', () => {
      const result = registerSchema.safeParse({
        ...validData,
        fullName: 'J',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Full name must be at least 2 characters');
      }
    });

    it('should reject mismatched passwords', () => {
      const result = registerSchema.safeParse({
        ...validData,
        confirmPassword: 'different-password',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Passwords do not match');
      }
    });

    it('should reject invalid email', () => {
      const result = registerSchema.safeParse({
        ...validData,
        email: 'invalid-email',
      });
      expect(result.success).toBe(false);
    });

    it('should reject empty fields', () => {
      const result = registerSchema.safeParse({
        fullName: '',
        email: '',
        password: '',
        confirmPassword: '',
      });
      expect(result.success).toBe(false);
    });
  });

  describe('quoteSchema', () => {
    const validData = {
      address: '123 Solar Street, Austin, TX 78701',
      monthlyConsumptionKwh: '450',
      systemSizeKw: '5',
      downPayment: '1000',
    };

    it('should validate valid quote data', () => {
      const result = quoteSchema.safeParse(validData);
      expect(result.success).toBe(true);
      if (result.success) {
        // Should transform strings to numbers
        expect(result.data.monthlyConsumptionKwh).toBe(450);
        expect(result.data.systemSizeKw).toBe(5);
        expect(result.data.downPayment).toBe(1000);
      }
    });

    it('should allow optional down payment (defaults to 0)', () => {
      const result = quoteSchema.safeParse({
        address: '123 Solar Street, Austin, TX 78701',
        monthlyConsumptionKwh: '450',
        systemSizeKw: '5',
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.downPayment).toBe(0);
      }
    });

    it('should reject short address', () => {
      const result = quoteSchema.safeParse({
        ...validData,
        address: '123',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Please enter a complete address');
      }
    });

    it('should reject empty address', () => {
      const result = quoteSchema.safeParse({
        ...validData,
        address: '',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Address is required');
      }
    });

    it('should reject consumption below 1 kWh', () => {
      const result = quoteSchema.safeParse({
        ...validData,
        monthlyConsumptionKwh: '0',
      });
      expect(result.success).toBe(false);
    });

    it('should reject consumption above 10,000 kWh', () => {
      const result = quoteSchema.safeParse({
        ...validData,
        monthlyConsumptionKwh: '15000',
      });
      expect(result.success).toBe(false);
    });

    it('should reject system size below 1 kW', () => {
      const result = quoteSchema.safeParse({
        ...validData,
        systemSizeKw: '0',
      });
      expect(result.success).toBe(false);
    });

    it('should reject system size above 50 kW', () => {
      const result = quoteSchema.safeParse({
        ...validData,
        systemSizeKw: '100',
      });
      expect(result.success).toBe(false);
    });

    it('should reject negative down payment', () => {
      const result = quoteSchema.safeParse({
        ...validData,
        downPayment: '-100',
      });
      expect(result.success).toBe(false);
    });

    it('should reject non-numeric consumption', () => {
      const result = quoteSchema.safeParse({
        ...validData,
        monthlyConsumptionKwh: 'abc',
      });
      expect(result.success).toBe(false);
    });

    it('should transform string numbers to actual numbers', () => {
      const result = quoteSchema.safeParse(validData);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(typeof result.data.monthlyConsumptionKwh).toBe('number');
        expect(typeof result.data.systemSizeKw).toBe('number');
        expect(typeof result.data.downPayment).toBe('number');
      }
    });
  });
});
