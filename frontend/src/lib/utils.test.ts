import { cn, formatCurrency, formatDate, formatPercentage, getRiskBandColor } from './utils';

describe('utils', () => {
  describe('cn (classname merger)', () => {
    it('should merge class names', () => {
      const result = cn('foo', 'bar');
      expect(result).toBe('foo bar');
    });

    it('should handle conditional classes', () => {
      const result = cn('base', true && 'included', false && 'excluded');
      expect(result).toBe('base included');
    });

    it('should merge conflicting Tailwind classes', () => {
      const result = cn('p-4', 'p-8');
      expect(result).toBe('p-8');
    });

    it('should handle undefined and null', () => {
      const result = cn('base', undefined, null, 'end');
      expect(result).toBe('base end');
    });
  });

  describe('formatCurrency', () => {
    it('should format positive numbers as USD by default', () => {
      const result = formatCurrency(1234.56);
      expect(result).toBe('$1,234.56');
    });

    it('should format zero', () => {
      const result = formatCurrency(0);
      expect(result).toBe('$0.00');
    });

    it('should format large numbers with commas', () => {
      const result = formatCurrency(1000000);
      expect(result).toBe('$1,000,000.00');
    });

    it('should round to 2 decimal places', () => {
      const result = formatCurrency(99.999);
      expect(result).toBe('$100.00');
    });

    it('should support different currencies', () => {
      const result = formatCurrency(1234.56, 'EUR');
      expect(result).toContain('1,234.56');
    });
  });

  describe('formatDate', () => {
    it('should format date string', () => {
      const result = formatDate('2024-01-15');
      expect(result).toBe('Jan 15, 2024');
    });

    it('should format Date object', () => {
      const result = formatDate(new Date('2024-06-20'));
      expect(result).toBe('Jun 20, 2024');
    });

    it('should format ISO date string', () => {
      const result = formatDate('2024-12-25T10:30:00.000Z');
      expect(result).toBe('Dec 25, 2024');
    });
  });

  describe('formatPercentage', () => {
    it('should format decimal as percentage', () => {
      const result = formatPercentage(0.069);
      expect(result).toBe('6.9%');
    });

    it('should format zero', () => {
      const result = formatPercentage(0);
      expect(result).toBe('0.0%');
    });

    it('should format 100%', () => {
      const result = formatPercentage(1);
      expect(result).toBe('100.0%');
    });

    it('should round to 1 decimal place', () => {
      const result = formatPercentage(0.11999);
      expect(result).toBe('12.0%');
    });
  });

  describe('getRiskBandColor', () => {
    it('should return green classes for Band A', () => {
      const result = getRiskBandColor('A');
      expect(result).toBe('bg-green-100 text-green-800');
    });

    it('should return yellow classes for Band B', () => {
      const result = getRiskBandColor('B');
      expect(result).toBe('bg-yellow-100 text-yellow-800');
    });

    it('should return red classes for Band C', () => {
      const result = getRiskBandColor('C');
      expect(result).toBe('bg-red-100 text-red-800');
    });
  });
});
