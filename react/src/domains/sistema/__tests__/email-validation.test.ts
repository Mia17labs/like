import { describe, it, expect } from 'vitest';

import { isValidEmail } from '../admin-run';

describe('Email validation', () => {
it('should accept valid emails', () => {
expect(isValidEmail('user@example.com')).toBe(true);
expect(isValidEmail('john.doe@company.co.uk')).toBe(true);
expect(isValidEmail('test+alias@domain.org')).toBe(true);
expect(isValidEmail('123@numbers.com')).toBe(true);
  });

it('should reject emails without @', () => {
expect(isValidEmail('notanemail.com')).toBe(false);
expect(isValidEmail('nodomain')).toBe(false);
  });

it('should reject emails without domain dot', () => {
expect(isValidEmail('user@domain')).toBe(false);
expect(isValidEmail('test@localhost')).toBe(false);
  });

it('should reject emails with multiple @', () => {
expect(isValidEmail('user@domain@example.com')).toBe(false);
expect(isValidEmail('@@example.com')).toBe(false);
  });

it('should reject emails with spaces', () => {
expect(isValidEmail('user @example.com')).toBe(false);
expect(isValidEmail('user@ example.com')).toBe(false);
  });

it('should reject empty or whitespace-only emails', () => {
expect(isValidEmail('')).toBe(false);
expect(isValidEmail('   ')).toBe(false);
  });

it('should trim whitespace before validating', () => {

expect(isValidEmail('  user@example.com  ')).toBe(true);
  });

it('should reject @ at the beginning', () => {
expect(isValidEmail('@example.com')).toBe(false);
  });

it('should reject emails lacking proper structure', () => {
expect(isValidEmail('user@com')).toBe(false); 
expect(isValidEmail('plaintext')).toBe(false); 
  });
});
