import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

// Applied to every module's controller except auth/login itself. Keeping
// this a single reusable guard means adding real staff roles later is a
// one-place change.
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
