import { Injectable } from "@nestjs/common";
import * as bcrypt from "bcrypt";
import { UsersService } from "../users/users.service";
import { JwtService } from "@nestjs/jwt";
import { BusinessException } from "../common/exceptions/business.exception";
import { LoginDto } from "./dto/login.dto";
import { RegisterDto } from "./dto/register.dto";

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateUser(username: string, password: string): Promise<any> {
    const user = await this.usersService.findByUsername(username);
    if (!user) {
      throw new BusinessException({
        code: 20001,
        message: "Nome de utilizador ou palavra-passe incorreta",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new BusinessException({
        code: 20001,
        message: "Nome de utilizador ou palavra-passe incorreta",
      });
    }

    const { ...result } = user;
    return result;
  }

  async login(loginDto: LoginDto) {
    const user = await this.validateUser(loginDto.username, loginDto.password);
    const payload = { username: user.username, sub: user.id };
    return {
      access_token: this.jwtService.sign(payload),
      user,
    };
  }

  async register(registerDto: RegisterDto) {
    const existingUser = await this.usersService.findByUsername(
      registerDto.username,
    );
    if (existingUser) {
      throw new BusinessException({
        code: 409,
        message: "Nome de utilizador já existente",
      });
    }

    const existingEmail = await this.usersService.findByEmail(
      registerDto.email,
    );
    if (existingEmail) {
      throw new BusinessException({
        code: 409,
        message: "E-mail já utilizado",
      });
    }

    const user = await this.usersService.create(registerDto);

    const payload = { username: user.username, sub: user.id };
    return {
      access_token: this.jwtService.sign(payload),
      user,
    };
  }

  async getCurrentUser(userId: number) {
    const user = await this.usersService.findOne(userId);
    if (!user) {
      throw new BusinessException({
        code: 20001,
        message: "Utilizador inexistente",
      });
    }

    const menus = await this.usersService.getUserMenus(userId);

    // Explicitly determine if the user is an admin
    const isAdmin = user.roles.some((role) =>
      role.menus?.some((menu) => menu.path === "/system"),
    );

    return {
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        avatar: user.avatar,
        isActive: user.isActive,
        isProfilePublic: user.isProfilePublic,
        roles: user.roles,
        isAdmin, // Add the flag here
      },
      menus,
    };
  }
}
