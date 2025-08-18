import { Injectable, Logger } from '@nestjs/common';
import { createTransport, Transporter } from 'nodemailer';
import * as SMTPTransport from 'nodemailer/lib/smtp-transport';
import { RedisService } from 'src/redis/redis.service';

@Injectable()
export class MailerService {
  private readonly transporter: Transporter<SMTPTransport.SentMessageInfo>;

  constructor(private readonly redis: RedisService) {
    const options: SMTPTransport.Options = {
      host: process.env.MAIL_HOST,
      port: Number(process.env.MAIL_PORT) || 587,
      secure: true, // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_FRM,
        pass: process.env.SMTP_PASSWORD,
      },
    };

    this.transporter = createTransport(options);
  }

  generateOtp() {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    return otp;
  }

  async sendOtp(to: string): Promise<SMTPTransport.SentMessageInfo | Error> {
    Logger.log(`Sending OTP to ${to}`);
    const otp = this.generateOtp();
    Logger.log(`Generated OTP: ${otp}`);
    await this.redis.set(to, otp, 300);
    Logger.log(`OTP set in Redis for ${to}`);
    const mailOptions: SMTPTransport.MailOptions = {
      from: `"Support Team" <${process.env.SMTP_FRM}>`,
      to,
      subject: 'Your One-Time Password (OTP)',
      html: `
        <div style="font-family: Arial; padding: 20px; background: #f9f9f9;">
          <h2 style="color: #333;">Verification Code</h2>
          <p>Please use the following OTP to complete your verification:</p>
          <div style="text-align: center; margin: 20px 0;">
            <span style="font-size: 24px; font-weight: bold; color: #fff; background: #007bff; padding: 10px 20px; border-radius: 5px;">
              ${otp}
            </span>
          </div>
          <p style="font-size: 12px; color: #666;">This code will expire in 5 minutes. Do not share it with anyone.</p>
        </div>
      `,
    };

    try {
      return await this.transporter.sendMail(mailOptions);
    } catch (error: unknown) {
      Logger.error('Failed to send OTP email:', error);
      throw new Error('Failed to send OTP email');
    }
  }
}
