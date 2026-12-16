import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateUserDto, UserRole } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { UserResponseDto } from './dto/user-response.dto.js';
import { LoginUserDto } from './dto/login-user.dto.js';
import { UserNotFoundException } from '../common/exceptions/user-not-found.exception.js';
import { plainToInstance } from 'class-transformer';

export interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  role: string;
  createdAt: Date;
}

@Injectable()
export class UsersService {
  private users: User[] = [
    {
      id: 1,
      name: 'Administrator',
      email: 'admin@example.com',
      password: 'hashed_password',
      role: UserRole.ADMIN,
      createdAt: new Date(),
    },
  ];
  private nextId = 2;

  async findAll(): Promise<UserResponseDto[]> {
    return this.users.map((user) =>
      plainToInstance(UserResponseDto, user, { excludeExtraneousValues: true }),
    );
  }

  async findOne(id: number): Promise<UserResponseDto> {
    const user = this.users.find((u) => u.id === id);
    if (!user) {
      throw new UserNotFoundException(id);
    }
    return plainToInstance(UserResponseDto, user, {
      excludeExtraneousValues: true,
    });
  }

  async findByEmail(email: string): Promise<User | undefined> {
    return this.users.find((u) => u.email === email);
  }

  async create(createUserDto: CreateUserDto): Promise<UserResponseDto> {
    const existing = this.users.find((u) => u.email === createUserDto.email);
    if (existing) {
      throw new ConflictException('Email sudah terdaftar');
    }

    const user: User = {
      id: this.nextId++,
      name: createUserDto.name,
      email: createUserDto.email,
      password: createUserDto.password,
      role: createUserDto.role || UserRole.USER,
      createdAt: new Date(),
    };

    this.users.push(user);
    return plainToInstance(UserResponseDto, user, {
      excludeExtraneousValues: true,
    });
  }

  async login(
    loginUserDto: LoginUserDto,
  ): Promise<{ accessToken: string; user: UserResponseDto }> {
    const user = await this.findByEmail(loginUserDto.email);
    if (!user || user.password !== loginUserDto.password) {
      throw new UnauthorizedException('Email atau password salah');
    }

    const payload = Buffer.from(
      JSON.stringify({ sub: user.id, email: user.email, role: user.role }),
    ).toString('base64');

    return {
      accessToken: `sim-jwt.${payload}`,
      user: plainToInstance(UserResponseDto, user, {
        excludeExtraneousValues: true,
      }),
    };
  }

  async update(
    id: number,
    updateUserDto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    const userIndex = this.users.findIndex((u) => u.id === id);
    if (userIndex === -1) {
      throw new UserNotFoundException(id);
    }
    this.users[userIndex] = {
      ...this.users[userIndex],
      ...updateUserDto,
    };
    return plainToInstance(UserResponseDto, this.users[userIndex], {
      excludeExtraneousValues: true,
    });
  }

  async remove(id: number): Promise<void> {
    const userIndex = this.users.findIndex((u) => u.id === id);
    if (userIndex === -1) {
      throw new UserNotFoundException(id);
    }
    this.users.splice(userIndex, 1);
  }
}
