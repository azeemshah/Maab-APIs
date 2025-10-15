import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { Organization } from './organization.schema';
import { User } from './user.schema';

export type SupplierDocument = HydratedDocument<Supplier>;

@Schema({ timestamps: true })
export class Supplier {
  @Prop({ type: String, required: true, trim: true })
  crn: string;

  @Prop({ type: String, trim: true })
  street_name: string;

  @Prop({ type: String, trim: true })
  building_number: string;

  @Prop({ type: String, trim: true })
  plot_identification: string;

  @Prop({ type: String, trim: true })
  city_subdivision_name: string;

  @Prop({ type: String, trim: true })
  city_name: string;

  @Prop({ type: String, trim: true })
  postal_zone: string;

  @Prop({ type: String, required: true })
  country: string;

  @Prop({ type: String, trim: true })
  vat_Number: string;

  @Prop({ type: String, trim: true })
  vat_name: string;

  @Prop({ type: Types.ObjectId, ref: Organization.name, required: true })
  organization: Types.ObjectId;

  @Prop({type: Types.ObjectId, ref: User.name, required: true})
  createdBy: Types.ObjectId;

  @Prop({type: Types.ObjectId, ref: User.name})
  updatedBy: Types.ObjectId | null;
}

export const SupplierSchema = SchemaFactory.createForClass(Supplier);
