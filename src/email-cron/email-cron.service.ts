import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { MailerService } from '@nestjs-modules/mailer';
import { GraphMailService } from 'src/graph-mail/graph-mail.service';
import { EmailQueue } from 'src/schema/email-queue.schema';

@Injectable()
export class EmailCronService {
  private readonly logger = new Logger(EmailCronService.name);

  private readonly HOURLY_LIMIT = 500; // SMTP hourly limit
  private readonly BATCH_SIZE = 8; // per minute
  private readonly MAX_RETRIES = 3; // retry limit
  private readonly RETRY_DELAY_MINUTES = 5; // wait before retry
  private sentCount = 0;

  constructor(
    @InjectModel(EmailQueue.name) private emailQueueModel: Model<EmailQueue>,
    private readonly mailerService: MailerService,
    private readonly graphMailService: GraphMailService
  ) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async processPendingEmails() {
    if (this.sentCount >= this.HOURLY_LIMIT) {
      this.logger.warn('Hourly email limit reached. Waiting...');
      return;
    }

    const availableSlots = this.HOURLY_LIMIT - this.sentCount;
    const batchSize = Math.min(this.BATCH_SIZE, availableSlots);

    const now = new Date();

    const pendingEmails = await this.emailQueueModel
      .find({
        status: 'pending',
        $or: [
          { next_attempt_at: null },
          { next_attempt_at: { $lte: now } },
        ],
      })
      .sort({ createdAt: 1 })
      .limit(batchSize);

    for (const email of pendingEmails) {
      try {
        if(process.env.NODE_ENV === 'development') {
          await this.mailerService.sendMail({
            to: email.to_email,
            subject: email.subject,
            template: email.template,
            context: email.context,
          });
        } else {
          await this.graphMailService.sendMailTemplate(
            email.to_email,
            email.subject,
            email.template,
            email.context,
          );
        }
        
        email.status = 'sent';
        email.sent_at = new Date();
        await email.save();

        this.sentCount++;
        this.logger.log(`✅ Email sent to ${email.to_email}`);
      } catch (err) {
        // console.log(err);
        email.retry_count += 1;

        if (email.retry_count >= this.MAX_RETRIES) {
          email.status = 'failed';
          this.logger.error(`❌ Email permanently failed to ${email.to_email}`);
        } else {
          email.next_attempt_at = new Date(Date.now() + this.RETRY_DELAY_MINUTES * 60 * 1000);
          this.logger.warn(`⚠️ Retry ${email.retry_count} for ${email.to_email} in ${this.RETRY_DELAY_MINUTES} min`);
        }

        await email.save();
      }
    }
  }

  @Cron(CronExpression.EVERY_HOUR)
  resetCounter() {
    this.sentCount = 0;
    this.logger.log('⏱ Hourly email counter reset.');
  }
}
