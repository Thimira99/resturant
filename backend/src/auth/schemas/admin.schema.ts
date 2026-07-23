import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ collection: 'Admin', timestamps: true })
export class Admin extends Document {
  @Prop({ required: true, unique: true, trim: true })
  username: string;

  @Prop({ required: true })
  passwordHash: string;

  @Prop({ trim: true })
  displayName?: string;
}

export const AdminSchema = SchemaFactory.createForClass(Admin);
