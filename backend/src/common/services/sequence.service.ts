import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Counter } from '../schemas/counter.schema';

@Injectable()
export class SequenceService {
  constructor(
    @InjectModel(Counter.name) private readonly counterModel: Model<Counter>
  ) {}

  // Atomically increments and returns the next number for `key`, then
  // formats it with the given prefix, e.g. nextFormatted('reservation', 'RES')
  // -> "RES-0001". Padding grows past 4 digits automatically so numbers
  // never truncate.
  async nextFormatted(key: string, prefix: string): Promise<string> {
    const counter = await this.counterModel.findOneAndUpdate(
      { key },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );
    const padded = String(counter.seq).padStart(4, '0');
    return `${prefix}-${padded}`;
  }
}
