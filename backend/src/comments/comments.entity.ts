import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { User } from "../users/user.entity";
import { ApiProperty } from "@nestjs/swagger";

@Entity("comments")
export class Comment {
  @ApiProperty({ description: "ID do comentário" })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: "Conteúdo do comentário" })
  @Column("text")
  content: string;

  @ApiProperty({ type: () => User, description: "Autor do comentário" })
  @ManyToOne(() => User, (user) => user.authoredComments, {
    onDelete: "SET NULL",
  })
  @JoinColumn({ name: "authorId" })
  author: User;

  @Column({ nullable: true })
  authorId: number;

  @ApiProperty({
    type: () => User,
    description: "Dono do perfil que foi comentado",
  })
  @ManyToOne(() => User, (user) => user.commentsOnProfile, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "profileOwnerId" })
  profileOwner: User;

  @Column({ nullable: true })
  profileOwnerId: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
