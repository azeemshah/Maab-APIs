import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { EmailQueue } from 'src/schema/email-queue.schema';

@Injectable()
export class EmailQueueService {
  constructor(
    @InjectModel(EmailQueue.name) private emailQueueModel: Model<EmailQueue>,
    private cfg: ConfigService,
  ) {}

  async queueEmail(to: string, subject: string, template: string, context: any) {

    await this.emailQueueModel.create({
      to_email: to,
      subject,
      template,
      context: {
        ...context,
        appName: this.cfg.get<string>('APP_NAME'),
      },
      status: 'pending',
    });
  }
}
