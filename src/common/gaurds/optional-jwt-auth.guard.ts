import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/** Loads the user when a valid token is sent; otherwise the request is anonymous. */
@Injectable()
export class OptionalJwtAuthGuard extends AuthGuard('jwt') {
  handleRequest<TUser>(_err: unknown, user: TUser | false): TUser {
    return (user || undefined) as TUser;
  }
}
