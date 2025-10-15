import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { UsersModule } from './api/users/users.module';
import { AuthModule } from './api/auth/auth.module';
import { AdminModule } from './api/admin/admin.module';
import { MailerModule } from '@nestjs-modules/mailer';
import { getSmtpConfig } from './config/smtp';
import { ScheduleModule } from '@nestjs/schedule';

@Module({
  imports: [
    ConfigModule.forRoot({ 
      envFilePath: '.env', 
      isGlobal: true 
    }),
    MongooseModule.forRoot(process.env.DATABASE_URL || 'mongodb://localhost:27017/Maab'),
    MailerModule.forRoot(getSmtpConfig()),
    ScheduleModule.forRoot(),
    UsersModule,
    AuthModule,
    AdminModule
  ],
})
export class AppModule {}
