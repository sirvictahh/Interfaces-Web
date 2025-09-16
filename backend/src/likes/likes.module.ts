import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { LikesService } from "./likes.service";
import { LikesController } from "./likes.controller";
import { Like } from "./likes.entity";
import { User } from "../users/user.entity";

@Module({
  imports: [TypeOrmModule.forFeature([Like, User])],
  controllers: [LikesController],
  providers: [LikesService],
})
export class LikesModule {}
