import { SignUpDto } from './dtos/signup.dto';
import { InjectModel } from '@nestjs/mongoose';
import { User } from './schemas/user.schemas';
import { Model } from 'mongoose';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dtos/login.dto';
import { ResetPasswordDto } from './dtos/resetPassword.dto';
import { ForgotPasswordDto } from './dtos/forgotPassword.dto';
import { verifyOtpDto } from './dtos/verifyOtp.dto';
import { JwtService } from '@nestjs/jwt';
import { RedisService } from 'src/redis/redis.service';
import { MailerService } from 'src/mailer/mailer.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private UserModel: Model<User>,
    private jwtService: JwtService,
    private redis: RedisService,
    private mailerService: MailerService,
  ) {}

  async getAllUsers() {
    const users = await this.UserModel.find();
    return users;
  }

  async signUp(signUpData: SignUpDto) {
    const { name, email, password } = signUpData;
    const emailInUse = await this.UserModel.findOne({
      email,
    });

    if (emailInUse) {
      throw new BadRequestException('email already in use');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await this.UserModel.create({
      name,
      email,
      password: hashedPassword,
    });

    return {
      message: 'User created successfully',
    };
  }

  async login(loginData: LoginDto) {
    const { email, password } = loginData;

    const user = await this.UserModel.findOne({ email });

    if (!user) {
      throw new UnauthorizedException('Wrong credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new BadRequestException('Invalid credentials');
    }

    const accessToken = this.jwtService.sign(
      { userId: user._id },
      { expiresIn: '1d' },
    );

    return {
      message: 'Login successful',
      accessToken: accessToken,
    };
  }

  async forgotPassword(forgot: ForgotPasswordDto) {
    const { email } = forgot;

    const user = await this.UserModel.findOne({ email });

    if (!user) {
      throw new NotFoundException('User not found');
    }
    Logger.log(`Sending OTP`);
    await this.mailerService.sendOtp(email);

    return {
      message: 'OTP sent successfully',
    };
  }

  async verifyOtp(verifyData: verifyOtpDto) {
    const storedOtp = await this.redis.get(verifyData.email);

    if (!storedOtp) {
      throw new BadRequestException('OTP expired');
    }

    if (storedOtp !== verifyData.otp) {
      throw new BadRequestException('Invalid OTP');
    }

    await this.redis.del(verifyData.email);

    return {
      message: 'OTP verified successfully',
    };
  }

  async resetPassword(resetPasswordData: ResetPasswordDto) {
    const { email, password, confirmPassword } = resetPasswordData;

    const user = await this.UserModel.findOne({ email });

    if (!user) {
      throw new UnauthorizedException('Wrong credentials');
    }

    if (password !== confirmPassword) {
      throw new BadRequestException('Passwords do not match');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await this.UserModel.updateOne({ email }, { password: hashedPassword });

    return {
      message: 'Password reset successful',
    };
  }

  async deleteUser(userId: string) {
    const user = await this.UserModel.findByIdAndDelete(userId);

    if (!user) {
      throw new BadRequestException('User not found');
    }
    return {
      message: 'User deleted successfully',
    };
  }
}
