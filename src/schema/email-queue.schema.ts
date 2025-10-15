import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class EmailQueue extends Document {
  @Prop({ required: true })
  to_email: string;

  @Prop({ required: true })
  subject: string;

  @Prop({ required: true })
  template: string;

  @Prop({ type: Object, required: true })
  context: Record<string, any>;

  @Prop({ enum: ['pending', 'sent', 'failed'], default: 'pending' })
  status: string;

  @Prop({ type: Date })
  sent_at?: Date;

  @Prop({ default: 0 })
  retry_count: number;

  @Prop({ type: Date, default: null })
  next_attempt_at?: Date;
}

export const EmailQueueSchema = SchemaFactory.createForClass(EmailQueue);
