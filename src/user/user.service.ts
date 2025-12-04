import { Injectable, NotFoundException, ConflictException, Logger } from '@nestjs/common';
import { PrismaService } from '../common/services/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PaginationDto, PaginatedResponse } from '../common/dto/pagination.dto';
import { UserResponseDto } from './dto/user-response.dto';

/**
 * User Service
 * Handles user CRUD operations for social auth users
 */
@Injectable()
export class UserService {
  private readonly logger = new Logger(UserService.name);

  constructor(private prisma: PrismaService) {}

  /**
   * Create a new user (admin only)
   * For testing or manual user creation
   */
  async create(createUserDto: CreateUserDto): Promise<UserResponseDto> {
    const { socialProvider, socialId, email, ...rest } = createUserDto;

    // Check if user already exists with this social provider + ID
    const existingUser = await this.prisma.user.findUnique({
      where: {
        socialProvider_socialId: {
          socialProvider,
          socialId,
        },
      },
    });

    if (existingUser) {
      throw new ConflictException('User with this social provider and ID already exists');
    }

    // Create user
    const user = await this.prisma.user.create({
      data: {
        socialProvider,
        socialId,
        email,
        ...rest,
      },
    });

    this.logger.log(`User created: ${user.email || user.id} via ${socialProvider}`);

    return user as UserResponseDto;
  }

  /**
   * Get all users with pagination
   */
  async findAll(paginationDto: PaginationDto): Promise<PaginatedResponse<UserResponseDto>> {
    const { page = 1, limit = 10 } = paginationDto;
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count(),
    ]);

    return {
      data: users as UserResponseDto[],
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get user by ID
   */
  async findOne(id: string): Promise<UserResponseDto> {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return user as UserResponseDto;
  }

  /**
   * Update user
   */
  async update(id: string, updateUserDto: UpdateUserDto): Promise<UserResponseDto> {
    // Check if user exists
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    // Update user
    const updatedUser = await this.prisma.user.update({
      where: { id },
      data: updateUserDto,
    });

    this.logger.log(`User updated: ${updatedUser.email || updatedUser.id}`);

    return updatedUser as UserResponseDto;
  }

  /**
   * Delete user (soft delete by deactivating)
   */
  async remove(id: string): Promise<{ message: string }> {
    // Check if user exists
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    // Soft delete by deactivating
    await this.prisma.user.update({
      where: { id },
      data: { isActive: false },
    });

    this.logger.log(`User deactivated: ${user.email || user.id}`);

    return { message: 'User successfully deactivated' };
  }

  /**
   * Hard delete user (permanent deletion)
   */
  async hardRemove(id: string): Promise<{ message: string }> {
    // Check if user exists
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    // Hard delete
    await this.prisma.user.delete({
      where: { id },
    });

    this.logger.log(`User permanently deleted: ${user.email || user.id}`);

    return { message: 'User permanently deleted' };
  }
}
