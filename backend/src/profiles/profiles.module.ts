import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ProfilesService } from "./profiles.service";
import { ProfilesController } from "./profiles.controller";
import { User } from "../users/user.entity";
import { Comment } from "../comments/comments.entity"; // Import Comment entity
import { Like } from "../likes/likes.entity"; // Import Like entity

@Module({
  // Add Comment and Like to the imports array
  imports: [TypeOrmModule.forFeature([User, Comment, Like])],
  controllers: [ProfilesController],
  providers: [ProfilesService],
})
export class ProfilesModule {}
