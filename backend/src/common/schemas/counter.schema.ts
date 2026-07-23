import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

// Backs the auto-generated, human-readable sequence numbers (reservation
// no., bill no.) via atomic $inc updates -- safe under concurrent requests,
// unlike "count existing documents + 1".
@Schema({ collection: 'Counter' })
export class Counter extends Document {
  @Prop({ required: true, unique: true })
  key: string;

  @Prop({ required: true, default: 0 })
  seq: number;
}

export const CounterSchema = SchemaFactory.createForClass(Counter);
