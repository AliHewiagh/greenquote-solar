import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { UsersService } from '../users';
import { Role } from '@prisma/client';

describe('AuthService', () => {
  let authService: AuthService;
  let usersService: jest.Mocked<UsersService>;
  let jwtService: jest.Mocked<JwtService>;

  const mockUser = {
    id: 'user-123',
    email: 'test@example.com',
    password: '$2b$10$hashedpassword',
    fullName: 'Test User',
    role: Role.USER,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockJwtToken = 'mock-jwt-token';

  beforeEach(async () => {
    const mockUsersService = {
      findByEmail: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
    };

    const mockJwtService = {
      sign: jest.fn().mockReturnValue(mockJwtToken),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: mockUsersService },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();

    authService = module.get<AuthService>(AuthService);
    usersService = module.get(UsersService);
    jwtService = module.get(JwtService);
  });

  describe('validateUser', () => {
    it('should return user if email and password are valid', async () => {
      const password = 'password123';
      const hashedPassword = await bcrypt.hash(password, 10);
      const userWithHash = { ...mockUser, password: hashedPassword };

      usersService.findByEmail.mockResolvedValue(userWithHash);

      const result = await authService.validateUser(
        'test@example.com',
        password,
      );

      expect(result).toEqual(userWithHash);
      expect(usersService.findByEmail).toHaveBeenCalledWith('test@example.com');
    });

    it('should return null if user not found', async () => {
      usersService.findByEmail.mockResolvedValue(null);

      const result = await authService.validateUser(
        'notfound@example.com',
        'password123',
      );

      expect(result).toBeNull();
    });

    it('should return null if password is invalid', async () => {
      usersService.findByEmail.mockResolvedValue(mockUser);

      const result = await authService.validateUser(
        'test@example.com',
        'wrongpassword',
      );

      expect(result).toBeNull();
    });
  });

  describe('register', () => {
    const registerDto = {
      email: 'new@example.com',
      password: 'password123',
      fullName: 'New User',
    };

    it('should create a new user and return auth response', async () => {
      usersService.findByEmail.mockResolvedValue(null);
      usersService.create.mockResolvedValue({
        ...mockUser,
        email: registerDto.email,
        fullName: registerDto.fullName,
      });

      const result = await authService.register(registerDto);

      expect(result.accessToken).toBe(mockJwtToken);
      expect(result.user.email).toBe(registerDto.email);
      expect(result.user.fullName).toBe(registerDto.fullName);
      expect(usersService.create).toHaveBeenCalledWith({
        email: registerDto.email,
        password: expect.any(String),
        fullName: registerDto.fullName,
      });
    });

    it('should throw ConflictException if email already exists', async () => {
      usersService.findByEmail.mockResolvedValue(mockUser);

      await expect(authService.register(registerDto)).rejects.toThrow(
        ConflictException,
      );
      expect(usersService.create).not.toHaveBeenCalled();
    });

    it('should hash the password before saving', async () => {
      usersService.findByEmail.mockResolvedValue(null);
      usersService.create.mockResolvedValue(mockUser);

      await authService.register(registerDto);

      const createCall = usersService.create.mock.calls[0][0];
      expect(createCall.password).not.toBe(registerDto.password);
      expect(createCall.password).toMatch(/^\$2[aby]\$\d+\$/);
    });
  });

  describe('login', () => {
    it('should return auth response with JWT token', () => {
      const result = authService.login(mockUser);

      expect(result.accessToken).toBe(mockJwtToken);
      expect(result.user.id).toBe(mockUser.id);
      expect(result.user.email).toBe(mockUser.email);
      expect(result.user.fullName).toBe(mockUser.fullName);
      expect(result.user.role).toBe(mockUser.role);
      expect(jwtService.sign).toHaveBeenCalledWith({
        sub: mockUser.id,
        email: mockUser.email,
        role: mockUser.role,
      });
    });

    it('should not include password in response', () => {
      const result = authService.login(mockUser);

      expect(result.user).not.toHaveProperty('password');
    });
  });

  describe('getProfile', () => {
    it('should return user profile', async () => {
      usersService.findById.mockResolvedValue(mockUser);

      const result = await authService.getProfile(mockUser.id);

      expect(result.id).toBe(mockUser.id);
      expect(result.email).toBe(mockUser.email);
      expect(result.fullName).toBe(mockUser.fullName);
      expect(result.role).toBe(mockUser.role);
    });

    it('should throw UnauthorizedException if user not found', async () => {
      usersService.findById.mockResolvedValue(null);

      await expect(authService.getProfile('invalid-id')).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should not include password in profile', async () => {
      usersService.findById.mockResolvedValue(mockUser);

      const result = await authService.getProfile(mockUser.id);

      expect(result).not.toHaveProperty('password');
    });
  });
});
