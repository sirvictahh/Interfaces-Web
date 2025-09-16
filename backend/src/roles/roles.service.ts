import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { In, Repository } from "typeorm";
import { Role } from "./role.entity";
import { CreateRoleDto } from "./dto/create-role.dto";
import { UpdateRoleDto } from "./dto/update-role.dto";
import { Menu } from "../menus/menu.entity";

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
    @InjectRepository(Menu)
    private menuRepository: Repository<Menu>,
  ) {}

  async create(createRoleDto: CreateRoleDto): Promise<Role> {
    const { name, code, description, isActive, menuIds } = createRoleDto;
    const newRole = this.roleRepository.create({
      name,
      code,
      description,
      isActive,
    });

    if (menuIds && menuIds.length > 0) {
      const menus = await this.menuRepository.findBy({ id: In(menuIds) });
      newRole.menus = menus;
    }

    return this.roleRepository.save(newRole);
  }

  async findAll(): Promise<Role[]> {
    return this.roleRepository.find({ relations: ["menus"] });
  }

  async findOne(id: number): Promise<Role> {
    const role = await this.roleRepository.findOne({
      where: { id },
      relations: ["menus"],
    });
    if (!role) {
      throw new NotFoundException(`Papel com ID ${id} não encontrado`);
    }
    return role;
  }

  async update(id: number, updateRoleDto: UpdateRoleDto): Promise<Role> {
    const { menuIds, ...rest } = updateRoleDto;
    const role = await this.findOne(id); // findOne already throws if not found

    // Update basic properties
    this.roleRepository.merge(role, rest);

    // Update menu permissions
    if (menuIds !== undefined) {
      if (menuIds.length > 0) {
        const menus = await this.menuRepository.findBy({ id: In(menuIds) });
        role.menus = menus;
      } else {
        // If an empty array is passed, remove all menu associations
        role.menus = [];
      }
    }

    return this.roleRepository.save(role);
  }

  async remove(id: number): Promise<void> {
    const role = await this.findOne(id);
    await this.roleRepository.remove(role);
  }

  async updateRoleMenus(id: number, menuIds: number[]): Promise<Role> {
    const role = await this.findOne(id);
    if (!role) {
      throw new NotFoundException(`Papel com ID ${id} não encontrado`);
    }
    const menus = await this.menuRepository.findBy({ id: In(menuIds) });
    role.menus = menus;
    return this.roleRepository.save(role);
  }
}
