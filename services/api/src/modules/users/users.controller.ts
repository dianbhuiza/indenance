import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type { ServiceResponse, UserResponse } from '@indenance/contracts';
import type { User } from '../../generated/prisma/client';
import { Roles } from '../auth/guards/roles.decorator';
import type { AuthenticatedRequest } from '../auth/guards/auth.guard';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@ApiTags('users')
@Controller('users')
@Roles('ADMIN')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  private toUserResponse(user: User): ServiceResponse<UserResponse> {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      phone: user.phone,
      emailVerifiedAt: user.emailVerifiedAt,
      role: user.role,
      tenantId: user.tenantId,
    };
  }

  @Post()
  async create(
    @Body() createUserDto: CreateUserDto,
  ): Promise<ServiceResponse<UserResponse>> {
    return this.toUserResponse(await this.usersService.create(createUserDto));
  }

  @Get()
  async findAll(): Promise<ServiceResponse<UserResponse[]>> {
    const users = await this.usersService.findAll();
    return users.map((user) => this.toUserResponse(user));
  }

  @Get(':id')
  async findOne(
    @Param('id') id: string,
  ): Promise<ServiceResponse<UserResponse>> {
    return this.toUserResponse(await this.usersService.findOne(id));
  }

  @Patch(':id')
  async update(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<ServiceResponse<UserResponse>> {
    return this.toUserResponse(
      await this.usersService.updateAsAdmin(
        request.user.userId,
        id,
        updateUserDto,
      ),
    );
  }

  @Post(':id/verify-email')
  async verifyEmail(
    @Param('id') id: string,
  ): Promise<ServiceResponse<UserResponse>> {
    return this.toUserResponse(await this.usersService.verifyEmail(id));
  }

  @Delete(':id')
  async remove(
    @Param('id') id: string,
  ): Promise<ServiceResponse<UserResponse>> {
    return this.toUserResponse(await this.usersService.remove(id));
  }
}
