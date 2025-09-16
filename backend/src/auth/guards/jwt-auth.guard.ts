import {
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { Reflector } from "@nestjs/core";
import { IS_PUBLIC_KEY } from "..//decorators/public.decorator";
import { UsersService } from "../../users/users.service";

@Injectable()
export class JwtAuthGuard extends AuthGuard("jwt") {
  constructor(
    private reflector: Reflector,
    private usersService: UsersService,
  ) {
    super();
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Check if the route is marked as public
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true; // Bypass the guard for public routes
    }

    // This calls the `validate` method in `JwtStrategy`
    const can = (await super.canActivate(context)) as boolean;
    if (!can) {
      return false;
    }

    const request = context.switchToHttp().getRequest();
    const { user: jwtPayload } = request;

    if (!jwtPayload || jwtPayload.id === undefined || jwtPayload.id === null) {
      throw new UnauthorizedException("Invalid token payload");
    }

    const user = await this.usersService.findOneForAuth(jwtPayload.id);
    if (!user) {
      throw new UnauthorizedException("User not found");
    }

    request.user = user;
    return true;
  }
}
