import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { ExpenseCategory } from '../../common/enums';

@Schema({ collection: 'Expense', timestamps: true })
export class Expense extends Document {
  @Prop({ required: true, enum: ExpenseCategory })
  category: ExpenseCategory;

  @Prop({ trim: true })
  description?: string;

  @Prop({ required: true, min: 0 })
  amount: number;

  @Prop({ required: true })
  date: Date;

  @Prop({ trim: true })
  notes?: string;
}

export const ExpenseSchema = SchemaFactory.createForClass(Expense);
