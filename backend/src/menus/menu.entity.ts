import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Tree,
  TreeChildren,
  TreeParent,
  ManyToMany,
  JoinTable,
} from "typeorm";
import { ApiProperty } from "@nestjs/swagger";
import { Role } from "../roles/role.entity";

@Entity()
@Tree("materialized-path")
export class Menu {
  @PrimaryGeneratedColumn()
  @ApiProperty({ description: "ID do menu" })
  id: number;

  @Column()
  @ApiProperty({ description: "Nome do menu" })
  name: string;

  @Column({ nullable: true })
  @ApiProperty({ description: "Caminho do menu" })
  path: string;

  @Column({ nullable: true })
  @ApiProperty({ description: "Ícone do menu" })
  icon: string;

  @Column({ default: true })
  @ApiProperty({ description: "Está ativo" })
  isActive: boolean;

  @Column({ default: 0 })
  @ApiProperty({ description: "Ordem" })
  sort: number;

  @Column({ type: "varchar", nullable: true })
  @ApiProperty({ description: "Caminho do componente" })
  component: string;

  @Column({ type: "varchar", nullable: true })
  @ApiProperty({ description: "Tipo de menu", enum: ["menu", "button"] })
  type: "menu" | "button";

  @TreeChildren()
  @ApiProperty({ description: "Submenus", type: () => [Menu] })
  children: Menu[];

  @TreeParent()
  @ApiProperty({ description: "Menu pai", type: () => Menu })
  parent: Menu | null;

  @Column({ nullable: true })
  @ApiProperty({ description: "ID do menu pai" })
  parentId: number | null;

  @CreateDateColumn()
  @ApiProperty({ description: "Data de criação" })
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty({ description: "Data de atualização" })
  updatedAt: Date;

  @ManyToMany(() => Role, (role) => role.menus, {
    onDelete: "CASCADE",
  })
  @JoinTable({
    name: "menu_roles",
    joinColumn: {
      name: "menuId",
      referencedColumnName: "id",
    },
    inverseJoinColumn: {
      name: "roleId",
      referencedColumnName: "id",
    },
  })
  @ApiProperty({ description: "Lista de papéis", type: () => [Role] })
  roles: Role[];
}
