import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type RoleDocument = HydratedDocument<Role>;

@Schema({ timestamps: true })
export class Role {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ type: [String], trim: true })
  permissions: string[];

}

export const RoleSchema = SchemaFactory.createForClass(Role);
