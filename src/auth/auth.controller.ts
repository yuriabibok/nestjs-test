/**
 * CONCEPT: Auth Controller
 *
 * Demonstrates:
 * - @Public() decorator to skip global JWT guard
 * - @UseGuards(LocalAuthGuard) to trigger Passport local strategy
 * - @Body() for request body extraction
 * - @CurrentUser() custom param decorator
 * - Different @HttpCode for non-default status codes
 */
import {
  Controller,
  Post,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { TokenResponseDto } from './dto/token-response.dto';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { Public } from '@common/decorators/public.decorator';
import { CurrentUser } from '@common/decorators/current-user.decorator';
import { User } from '@app/users/entities/user.entity';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public() // Skip JWT auth - this IS the login endpoint
  @UseGuards(LocalAuthGuard) // Triggers LocalStrategy.validate()
  @Post('login')
  @HttpCode(HttpStatus.OK) // Login returns 200, not 201
  @ApiOperation({ summary: 'Login with email and password' })
  @ApiResponse({ status: 200, type: TokenResponseDto })
  // Note: LoginDto is used for Swagger docs; actual validation is by Passport
  login(
    @Body() _loginDto: LoginDto,
    @CurrentUser() user: User,
  ) {
    // At this point, LocalStrategy.validate() has already verified credentials
    // and attached the user to the request
    return this.authService.login(user);
  }

  @Public()
  @Post('register')
  @ApiOperation({ summary: 'Register a new account' })
  @ApiResponse({ status: 201, type: TokenResponseDto })
  register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token' })
  @ApiResponse({ status: 200, type: TokenResponseDto })
  refresh(@Body('refreshToken') refreshToken: string) {
    return this.authService.refreshTokens(refreshToken);
  }
}
