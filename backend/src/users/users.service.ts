import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { In, Not, Repository } from "typeorm";
import * as bcrypt from "bcrypt";
import { User } from "./user.entity";
import { Role } from "../roles/role.entity";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
import { MenusService } from "../menus/menus.service";
import { Menu } from "../menus/menu.entity";

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
    private menusService: MenusService,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const { username, password, email, roleIds } = createUserDto;
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = this.usersRepository.create({
      username,
      password: hashedPassword,
      email,
    });

    // Assign default 'user' role if no roles are provided
    const roles =
      roleIds && roleIds.length > 0
        ? await this.roleRepository.findBy({ id: In(roleIds) })
        : await this.roleRepository.find({ where: { code: "user" } });

    newUser.roles = roles;

    return this.usersRepository.save(newUser);
  }

  async findAll(query?: {
    id?: number;
    username?: string;
    email?: string;
    isProfilePublic?: boolean;
  }): Promise<User[]> {
    const where: any = {};

    if (query?.id !== undefined && query.id !== null) {
      where.id = query.id;
    } else {
      // By default, do not include the superadmin in general user lists
      where.id = Not(0);
    }

    if (query?.username) where.username = query.username;
    if (query?.email) where.email = query.email;
    if (query?.isProfilePublic !== undefined)
      where.isProfilePublic = query.isProfilePublic;

    // Consistently load roles and their associated menus
    return this.usersRepository.find({
      where,
      relations: ["roles", "roles.menus"],
    });
  }

  async findOne(id: number): Promise<User> {
    const user = await this.usersRepository.findOne({
      where: { id },
      // Consistently load roles and their associated menus
      relations: ["roles", "roles.menus"],
    });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    return user;
  }

  async findOneForAuth(id: number): Promise<User | undefined> {
    return this.usersRepository
      .createQueryBuilder("user")
      .where("user.id = :id", { id })
      .addSelect("user.password")
      .leftJoinAndSelect("user.roles", "roles")
      .leftJoinAndSelect("roles.menus", "menus") // Ensure menus are loaded for auth
      .getOne();
  }

  async findByUsername(username: string): Promise<User | undefined> {
    return this.usersRepository
      .createQueryBuilder("user")
      .where("user.username = :username", { username })
      .addSelect("user.password")
      .leftJoinAndSelect("user.roles", "roles")
      .leftJoinAndSelect("roles.menus", "menus") // Ensure menus are loaded for auth
      .getOne();
  }

  async findByEmail(email: string): Promise<User | undefined> {
    return this.usersRepository.findOne({
      where: { email },
      relations: ["roles", "roles.menus"],
    });
  }

  async remove(id: number): Promise<void> {
    await this.usersRepository.delete(id);
  }

  async update(id: number, updateUserDto: UpdateUserDto): Promise<User> {
    const { roleIds, ...rest } = updateUserDto;
    await this.usersRepository.update(id, rest);

    if (roleIds !== undefined) {
      const user = await this.usersRepository.findOne({ where: { id } });
      if (user) {
        user.roles = await this.roleRepository.findBy({ id: In(roleIds) });
        await this.usersRepository.save(user);
      }
    }

    return this.findOne(id);
  }

  async updateStatus(id: number, isActive: boolean): Promise<User> {
    await this.usersRepository.update(id, { isActive });
    return this.findOne(id);
  }

  async getUserMenus(userId: number): Promise<Menu[]> {
    const user = await this.findOne(userId);
    if (!user || !user.roles) {
      return [];
    }

    const allMenus: Menu[] = [];
    const menuIds = new Set<number>();

    user.roles.forEach((role) => {
      if (role.menus) {
        role.menus.forEach((menu) => {
          if (!menuIds.has(menu.id)) {
            menuIds.add(menu.id);
            allMenus.push(menu);
          }
        });
      }
    });

    // Use the service to build the final tree structure
    return this.menusService.buildMenuTree(allMenus);
  }
}
