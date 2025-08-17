import { Module, Global } from '@nestjs/common';
import { MailerService } from './mailer.service';

@Global()
@Module({
  providers: [MailerService],
  exports: [MailerService], // allow other modules to use it
})
export class MailerModule {}
