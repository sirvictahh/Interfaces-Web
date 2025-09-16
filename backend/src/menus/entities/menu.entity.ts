import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";
import { ApiProperty } from "@nestjs/swagger";

@Entity("menus")
export class Menu {
  @ApiProperty({ description: "ID do menu" })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: "Nome do menu" })
  @Column()
  name: string;

  @ApiProperty({ description: "Caminho do menu" })
  @Column({ nullable: true })
  path: string;

  @ApiProperty({ description: "Ícone do menu" })
  @Column({ nullable: true })
  icon: string;

  @ApiProperty({ description: "ID do menu pai" })
  @Column({ nullable: true })
  parentId: number;

  @ApiProperty({ description: "Ordem" })
  @Column({ default: 0 })
  order: number;

  @ApiProperty({ description: "Estado do menu" })
  @Column({ default: "enabled" })
  status: "enabled" | "disabled";

  @ApiProperty({ description: "Tipo de menu" })
  @Column({ default: "menu" })
  type: "menu" | "button";

  @ApiProperty({ description: "Caminho do componente" })
  @Column({ nullable: true })
  component: string;

  @ApiProperty({ description: "Identificador de permissão" })
  @Column({ nullable: true })
  permission: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Campo virtual, não mapeado para a base de dados
  children?: Menu[];
}
