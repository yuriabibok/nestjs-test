/**
 * CONCEPT: Controller with decorators
 *
 * Controllers handle incoming HTTP requests and return responses.
 *
 * Key concepts:
 * - @Controller('users'): route prefix /users
 * - HTTP method decorators: @Get(), @Post(), @Put(), @Patch(), @Delete()
 * - Parameter decorators: @Param(), @Query(), @Body()
 * - @UseGuards(): apply guards to handler or class
 * - @UseInterceptors(): apply interceptors
 * - @SerializeOptions(): configure class-transformer serialization
 * - @HttpCode(): override default status code
 * - @ParseUUIDPipe: validates UUID format for route params
 * - @ApiTags(), @ApiBearerAuth(): Swagger documentation
 */
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
  UseGuards,
  UseInterceptors,
  ClassSerializerInterceptor,
  SerializeOptions,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PaginationDto } from '@common/dto/pagination.dto';
import { Roles } from '@common/decorators/roles.decorator';
import { CurrentUser } from '@common/decorators/current-user.decorator';
import { RolesGuard } from '@common/guards/roles.guard';
import { UserRole } from '@common/types/discriminated-unions';
import { User } from './entities/user.entity';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
@UseInterceptors(ClassSerializerInterceptor) // Auto-apply @Exclude/@Expose
@UseGuards(RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  /**
   * GET /users - List all users (admin only)
   * @SerializeOptions sets the serialization group for this handler
   */
  @Get()
  @Roles(UserRole.ADMIN)
  @SerializeOptions({ groups: ['admin'] })
  @ApiOperation({ summary: 'List all users (admin)' })
  findAll(@Query() paginationDto: PaginationDto) {
    return this.usersService.findAll(paginationDto.page, paginationDto.limit);
  }

  /**
   * GET /users/me - Get current user profile
   * Uses @CurrentUser() custom param decorator to extract user from request
   */
  @Get('me')
  @SerializeOptions({ groups: ['private'] })
  @ApiOperation({ summary: 'Get current user profile' })
  getProfile(@CurrentUser() user: User) {
    return this.usersService.findOne(user.id);
  }

  /**
   * GET /users/:id - Get user by ID (public profile)
   * @ParseUUIDPipe validates the ID format before reaching the handler
   */
  @Get(':id')
  @SerializeOptions({ groups: ['public'] })
  @ApiOperation({ summary: 'Get user by ID' })
  @ApiResponse({ status: 404, description: 'User not found' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.findOne(id);
  }

  /**
   * POST /users - Create a new user (admin only)
   * @HttpCode overrides the default 201 Created (though 201 is correct here,
   * this demonstrates the decorator)
   */
  @Post()
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  @SerializeOptions({ groups: ['admin'] })
  @ApiOperation({ summary: 'Create a new user (admin)' })
  @ApiResponse({ status: 409, description: 'Email already exists' })
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  /**
   * PATCH /users/:id - Update user
   */
  @Patch(':id')
  @SerializeOptions({ groups: ['private'] })
  @ApiOperation({ summary: 'Update user' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return this.usersService.update(id, updateUserDto);
  }

  /**
   * DELETE /users/:id - Delete user (admin only)
   * @HttpCode(204) returns No Content on successful deletion
   */
  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete user (admin)' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.remove(id);
  }
}
