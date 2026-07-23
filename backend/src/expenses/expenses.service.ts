import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Expense } from './schemas/expense.schema';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { UpdateExpenseDto } from './dto/update-expense.dto';
import { ExpenseCategory } from '../common/enums';

export interface ExpenseQuery {
  category?: ExpenseCategory;
  from?: string;
  to?: string;
}

@Injectable()
export class ExpensesService {
  constructor(
    @InjectModel(Expense.name) private readonly expenseModel: Model<Expense>
  ) {}

  create(dto: CreateExpenseDto) {
    return this.expenseModel.create(dto);
  }

  findAll(query: ExpenseQuery) {
    const filter: Record<string, unknown> = {};
    if (query.category) filter.category = query.category;
    if (query.from || query.to) {
      filter.date = {};
      if (query.from) (filter.date as any).$gte = new Date(query.from);
      if (query.to) (filter.date as any).$lte = new Date(query.to);
    }
    return this.expenseModel.find(filter).sort({ date: -1 });
  }

  async findOne(id: string) {
    const expense = await this.expenseModel.findById(id);
    if (!expense) throw new NotFoundException('Expense not found');
    return expense;
  }

  async update(id: string, dto: UpdateExpenseDto) {
    const expense = await this.findOne(id);
    Object.assign(expense, dto);
    await expense.save();
    return expense;
  }

  async remove(id: string) {
    const expense = await this.findOne(id);
    await expense.deleteOne();
    return { deleted: true };
  }
}
