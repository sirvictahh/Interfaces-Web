import { Entity, PrimaryGeneratedColumn, ManyToOne } from "typeorm";
import { User } from "../users/user.entity";
import { ApiProperty } from "@nestjs/swagger";

@Entity("likes")
export class Like {
  @ApiProperty({ description: "ID do like" })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ type: () => User, description: "Utilizador que deu o like" })
  @ManyToOne(() => User, (user) => user.givenLikes)
  liker: User;

  @ApiProperty({
    type: () => User,
    description: "Dono do perfil que recebeu o like",
  })
  @ManyToOne(() => User, (user) => user.likesOnProfile)
  profileOwner: User;
}
