import { Controller, Post, Body, Get, Request } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { LoginDto } from "./dto/login.dto";
import { RegisterDto } from "./dto/register.dto";
import { ApiTags, ApiOperation } from "@nestjs/swagger";
import { Public } from "./decorators/public.decorator";
@ApiTags("auth")
@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public() // Mark this route as public
  @Post("login")
  @ApiOperation({ summary: "Login do utilizador" })
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Public() // Mark this route as public
  @Post("register")
  @ApiOperation({ summary: "Registo de novo utilizador" })
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Get("current")
  @ApiOperation({ summary: "Obter informações do utilizador atual" })
  async getCurrentUser(@Request() req) {
    return this.authService.getCurrentUser(req.user.id);
  }
}
