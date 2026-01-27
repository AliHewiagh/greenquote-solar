import { Test, TestingModule } from '@nestjs/testing';
import { Role } from '@prisma/client';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { RegisterDto, LoginDto, AuthResponseDto, UserResponseDto } from './dto';
import type { JwtPayload } from '../../common/types';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: jest.Mocked<AuthService>;

  const mockUserResponse: UserResponseDto = {
    id: 'user-123',
    email: 'test@example.com',
    fullName: 'Test User',
    role: Role.USER,
    createdAt: new Date(),
  };

  const mockAuthResponse: AuthResponseDto = {
    accessToken: 'mock-jwt-token',
    user: mockUserResponse,
  };

  const mockUser = {
    id: 'user-123',
    email: 'test@example.com',
    password: '$2b$10$hashedpassword',
    fullName: 'Test User',
    role: Role.USER,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const mockAuthService = {
      register: jest.fn(),
      login: jest.fn(),
      getProfile: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: mockAuthService }],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get(AuthService);
  });

  describe('register', () => {
    const registerDto: RegisterDto = {
      email: 'new@example.com',
      password: 'password123',
      fullName: 'New User',
    };

    it('should call authService.register and return auth response', async () => {
      authService.register.mockResolvedValue(mockAuthResponse);

      const result = await controller.register(registerDto);

      expect(result).toEqual(mockAuthResponse);
      expect(authService.register).toHaveBeenCalledWith(registerDto);
      expect(authService.register).toHaveBeenCalledTimes(1);
    });
  });

  describe('login', () => {
    const loginDto: LoginDto = {
      email: 'test@example.com',
      password: 'password123',
    };

    it('should call authService.login with user from guard and return auth response', () => {
      authService.login.mockReturnValue(mockAuthResponse);

      const result = controller.login(loginDto, mockUser);

      expect(result).toEqual(mockAuthResponse);
      expect(authService.login).toHaveBeenCalledWith(mockUser);
      expect(authService.login).toHaveBeenCalledTimes(1);
    });

    it('should use the user from LocalAuthGuard, not from loginDto', () => {
      authService.login.mockReturnValue(mockAuthResponse);

      // loginDto has different credentials but user comes from guard
      const differentLoginDto: LoginDto = {
        email: 'different@example.com',
        password: 'differentPassword',
      };

      controller.login(differentLoginDto, mockUser);

      // Should be called with the user from guard, not dto
      expect(authService.login).toHaveBeenCalledWith(mockUser);
    });
  });

  describe('getProfile', () => {
    const jwtPayload: JwtPayload = {
      sub: 'user-123',
      email: 'test@example.com',
      role: Role.USER,
    };

    it('should call authService.getProfile and return user profile', async () => {
      authService.getProfile.mockResolvedValue(mockUserResponse);

      const result = await controller.getProfile(jwtPayload);

      expect(result).toEqual(mockUserResponse);
      expect(authService.getProfile).toHaveBeenCalledWith(jwtPayload.sub);
      expect(authService.getProfile).toHaveBeenCalledTimes(1);
    });

    it('should use user.sub from JWT payload to get profile', async () => {
      authService.getProfile.mockResolvedValue(mockUserResponse);

      const differentPayload: JwtPayload = {
        sub: 'different-user-456',
        email: 'different@example.com',
        role: Role.ADMIN,
      };

      await controller.getProfile(differentPayload);

      expect(authService.getProfile).toHaveBeenCalledWith('different-user-456');
    });
  });
});
