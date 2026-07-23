import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { JwtService } from '@nestjs/jwt';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { Admin } from './schemas/admin.schema';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(Admin.name) private readonly adminModel: Model<Admin>,
    private readonly jwtService: JwtService
  ) {}

  async login(dto: LoginDto) {
    const admin = await this.adminModel.findOne({ username: dto.username });
    if (!admin) {
      throw new UnauthorizedException('Invalid username or password');
    }

    const passwordMatches = await bcrypt.compare(
      dto.password,
      admin.passwordHash
    );
    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid username or password');
    }

    const token = await this.jwtService.signAsync({
      sub: admin._id.toString(),
      username: admin.username,
    });

    return {
      accessToken: token,
      admin: {
        id: admin._id.toString(),
        username: admin.username,
        displayName: admin.displayName || admin.username,
      },
    };
  }

  // Used by the seed script and, if you ever want it, a "create another
  // admin" endpoint later.
  async createAdmin(
    username: string,
    plainPassword: string,
    displayName?: string
  ) {
    const passwordHash = await bcrypt.hash(plainPassword, 10);
    return this.adminModel.create({ username, passwordHash, displayName });
  }
}
