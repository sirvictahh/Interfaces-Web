import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToMany,
  OneToMany,
  JoinTable,
} from "typeorm";
import { ApiProperty } from "@nestjs/swagger";
import { Role } from "../roles/role.entity";
import { Exclude } from "class-transformer";
import { Comment } from "../comments/comments.entity";
import { Like } from "../likes/likes.entity";

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  @ApiProperty({ description: "ID do utilizador" })
  id: number;

  @Column({ type: "longtext", nullable: true })
  @ApiProperty({
    description: "URL ou Base64 do avatar do utilizador",
    required: false,
  })
  avatar: string;

  @Column({ unique: true })
  @ApiProperty({ description: "Nome de utilizador" })
  username: string;

  @Column({ unique: true })
  @ApiProperty({ description: "E-mail" })
  email: string;

  @Column({ select: false })
  @Exclude()
  password?: string;

  @Column({ default: true })
  @ApiProperty({ description: "Está ativo" })
  isActive: boolean;

  @ApiProperty({ description: "Indica se o perfil do utilizador é público" })
  @Column({ default: false })
  isProfilePublic: boolean;

  @CreateDateColumn()
  @ApiProperty({ description: "Data de criação" })
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty({ description: "Data de atualização" })
  updatedAt: Date;

  @ManyToMany(() => Role, (role) => role.users)
  @JoinTable({
    name: "user_roles_role",
    joinColumn: { name: "userId", referencedColumnName: "id" },
    inverseJoinColumn: { name: "roleId", referencedColumnName: "id" },
  })
  @ApiProperty({ description: "Lista de papéis", type: () => [Role] })
  roles: Role[];

  @OneToMany(() => Comment, (comment) => comment.profileOwner)
  commentsOnProfile: Comment[];

  @OneToMany(() => Comment, (comment) => comment.author)
  authoredComments: Comment[];

  @OneToMany(() => Like, (like) => like.profileOwner)
  likesOnProfile: Like[];

  @OneToMany(() => Like, (like) => like.liker)
  givenLikes: Like[];
}
