import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToMany,
  JoinTable,
} from "typeorm";
import { ApiProperty } from "@nestjs/swagger";
import { Menu } from "../menus/menu.entity";
import { User } from "../users/user.entity"; // Import User entity

@Entity()
export class Role {
  @PrimaryGeneratedColumn()
  @ApiProperty({ description: "ID do papel" })
  id: number;

  @Column({ unique: true })
  @ApiProperty({ description: "Nome do papel" })
  name: string;

  @Column({ unique: true })
  @ApiProperty({ description: "Código único do papel (ex: admin, user)" })
  code: string;

  @Column({ nullable: true })
  @ApiProperty({ description: "Descrição do papel" })
  description: string;

  @Column({ default: true })
  @ApiProperty({ description: "Está ativo" })
  isActive: boolean;

  @ManyToMany(() => Menu, (menu) => menu.roles)
  @JoinTable({
    name: "menu_roles",
    joinColumn: { name: "roleId", referencedColumnName: "id" },
    inverseJoinColumn: { name: "menuId", referencedColumnName: "id" },
  })
  @ApiProperty({ description: "Lista de menus", type: () => [Menu] })
  menus: Menu[];

  @ManyToMany(() => User, (user) => user.roles)
  users: User[];

  @CreateDateColumn()
  @ApiProperty({ description: "Data de criação" })
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty({ description: "Data de atualização" })
  updatedAt: Date;
}
