import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";
import { ApiProperty } from "@nestjs/swagger";

@Entity("roles")
export class Role {
  @ApiProperty({ description: "ID do papel" })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: "Nome do papel" })
  @Column({ length: 50, unique: true })
  roleName: string;

  @ApiProperty({ description: "Descrição do papel" })
  @Column({ type: "text", nullable: true })
  description: string;

  @ApiProperty({ description: "Estado" })
  @Column({ default: true })
  status: boolean;

  @ApiProperty({ description: "Data de criação" })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: "Data de atualização" })
  @UpdateDateColumn()
  updatedAt: Date;
}
