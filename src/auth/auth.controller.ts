import { Body, Controller, Post, Get } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignUpDto } from './dtos/signup.dto';
import { LoginDto } from './dtos/login.dto';
import { ResetPasswordDto } from './dtos/resetPassword.dto';
import { ForgotPasswordDto } from './dtos/forgotPassword.dto';
import { verifyOtpDto } from './dtos/verifyOtp.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get('')
  async getAllUsers() {
    return this.authService.getAllUsers();
  }

  @Post('signup')
  async signUp(@Body() signUpData: SignUpDto) {
    return this.authService.signUp(signUpData);
  }

  @Post('login')
  async login(@Body() loginData: LoginDto) {
    return await this.authService.login(loginData);
  }

  @Post('forgot-password')
  async forgotPassword(@Body() forgot: ForgotPasswordDto) {
    return this.authService.forgotPassword(forgot);
  }

  @Post('verify-otp')
  async verifyOtp(@Body() verifyData: verifyOtpDto) {
    return this.authService.verifyOtp(verifyData);
  }

  @Post('reset-password')
  async resetPassword(@Body() resetPasswordData: ResetPasswordDto) {
    return this.authService.resetPassword(resetPasswordData);
  }
}
