import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { EmailQueueService } from './email-queue.service';
import { EmailCronService } from 'src/email-cron/email-cron.service';
import { GraphMailService } from 'src/graph-mail/graph-mail.service';
import { EmailQueue, EmailQueueSchema } from 'src/schema/email-queue.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: EmailQueue.name, schema: EmailQueueSchema }]),
  ],
  providers: [EmailQueueService, EmailCronService, GraphMailService],
  exports: [EmailQueueService],
})
export class EmailQueueModule {}
