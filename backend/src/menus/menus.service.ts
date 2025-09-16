import { Injectable, NotFoundException } from "@nestjs/common";
import { TreeRepository } from "typeorm";
import { Menu } from "./menu.entity";
import { CreateMenuDto } from "./dto/create-menu.dto";
import { UpdateMenuDto } from "./dto/update-menu.dto";
import { BusinessException } from "../common/exceptions/business.exception";
import { InjectRepository } from "@nestjs/typeorm";

@Injectable()
export class MenusService {
  constructor(
    @InjectRepository(Menu)
    private menuRepository: TreeRepository<Menu>,
  ) {}

  async findOne(id: number): Promise<Menu | null> {
    return this.menuRepository.findOne({ where: { id } });
  }

  async findAll(): Promise<Menu[]> {
    const menus = await this.menuRepository.find({
      order: {
        sort: "ASC",
      },
      relations: ["parent"],
    });
    return this.buildMenuTree(menus);
  }

  async findByIds(ids: number[]): Promise<Menu[]> {
    return this.menuRepository.findByIds(ids);
  }

  async findUserMenus(roleIds: number[]): Promise<Menu[]> {
    if (!roleIds || roleIds.length === 0) {
      return [];
    }

    const menus = await this.menuRepository
      .createQueryBuilder("menu")
      .innerJoin("menu.roles", "role", "role.id IN (:...roleIds)", { roleIds })
      .where("menu.isActive = :isActive", { isActive: true })
      .orderBy("menu.sort", "ASC")
      .getMany();

    // Return the flat list of unique menus. The tree will be built in the users.service.
    return Array.from(new Map(menus.map((m) => [m.id, m])).values());
  }

  buildMenuTree(menus: Menu[]): Menu[] {
    const menuMap = new Map<number, Menu & { children: Menu[] }>();
    const roots: (Menu & { children: Menu[] })[] = [];

    menus.forEach((menu) => {
      menuMap.set(menu.id, { ...menu, children: [] });
    });

    menus.forEach((menu) => {
      const menuNode = menuMap.get(menu.id);
      if (menu.parentId && menuMap.has(menu.parentId)) {
        const parent = menuMap.get(menu.parentId);
        parent.children.push(menuNode);
      } else {
        roots.push(menuNode);
      }
    });

    const sortMenus = (items: Menu[]) => {
      items.sort((a, b) => (a.sort || 0) - (b.sort || 0));
      items.forEach((item) => {
        if (item.children && item.children.length > 0) {
          sortMenus(item.children);
        }
      });
      return items;
    };

    return sortMenus(roots);
  }

  async create(createMenuDto: CreateMenuDto): Promise<Menu> {
    const menu = this.menuRepository.create({
      name: createMenuDto.name,
      path: createMenuDto.path,
      icon: createMenuDto.icon,
      sort: createMenuDto.order,
      isActive: createMenuDto.status,
      type: createMenuDto.type,
      component: createMenuDto.component,
      parentId: createMenuDto.parentId || null,
    });

    if (createMenuDto.parentId && createMenuDto.parentId !== 0) {
      const parent = await this.menuRepository.findOne({
        where: { id: createMenuDto.parentId },
      });
      if (parent) {
        menu.parent = parent;
      } else {
        throw new NotFoundException(
          `Menu pai com ID ${createMenuDto.parentId} não encontrado`,
        );
      }
    } else {
      menu.parent = null;
      menu.parentId = null;
    }

    return this.menuRepository.save(menu);
  }

  async update(id: number, updateMenuDto: UpdateMenuDto): Promise<Menu> {
    const menu = await this.menuRepository.findOne({ where: { id } });
    if (!menu) {
      throw new NotFoundException(`Menu com ID ${id} não encontrado`);
    }

    if (updateMenuDto.name !== undefined) menu.name = updateMenuDto.name;
    if (updateMenuDto.path !== undefined) menu.path = updateMenuDto.path;
    if (updateMenuDto.icon !== undefined) menu.icon = updateMenuDto.icon;
    if (updateMenuDto.order !== undefined) menu.sort = updateMenuDto.order;
    if (updateMenuDto.status !== undefined)
      menu.isActive = updateMenuDto.status;
    if (updateMenuDto.type !== undefined) menu.type = updateMenuDto.type;
    if (updateMenuDto.component !== undefined)
      menu.component = updateMenuDto.component;

    if (updateMenuDto.parentId !== undefined) {
      if (updateMenuDto.parentId === id) {
        throw new BusinessException({
          code: 20001,
          message: "Não se pode definir o menu pai como ele próprio",
        });
      }

      if (updateMenuDto.parentId === 0 || updateMenuDto.parentId === null) {
        menu.parent = null;
        menu.parentId = null;
      } else {
        const parent = await this.menuRepository.findOne({
          where: { id: updateMenuDto.parentId },
        });
        if (parent) {
          menu.parent = parent;
          menu.parentId = parent.id;
        } else {
          throw new NotFoundException(
            `Menu pai com ID ${updateMenuDto.parentId} não encontrado`,
          );
        }
      }
    }

    return this.menuRepository.save(menu);
  }

  async remove(id: number): Promise<void> {
    const menu = await this.menuRepository.findOne({
      where: { id },
      relations: ["children"],
    });

    if (!menu) {
      throw new BusinessException({
        code: 20001,
        message: "Menu não encontrado",
      });
    }

    if (menu.children && menu.children.length > 0) {
      throw new BusinessException({
        code: 20000,
        message: "Não é possível eliminar um menu que contém submenus",
      });
    }

    await this.menuRepository.remove(menu);
  }
}
