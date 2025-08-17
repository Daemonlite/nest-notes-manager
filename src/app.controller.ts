import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { AppService } from './app.service';
import * as authGuard from './auth/guards/auth.guard';

@UseGuards(authGuard.AuthGuard)
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(@Req() req: authGuard.AuthRequest): object {
    return {
      message: 'Hello World!',
      user: req.user?.sub,
    };
  }
}
