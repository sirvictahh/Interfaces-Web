import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { RolesService } from "./roles.service";
import { RolesController } from "./roles.controller";
import { Role } from "./role.entity";
import { Menu } from "../menus/menu.entity";
import { User } from "../users/user.entity";
import { MenusModule } from "../menus/menus.module";

@Module({
  imports: [TypeOrmModule.forFeature([Role, Menu, User]), MenusModule],
  controllers: [RolesController],
  providers: [RolesService],
  exports: [RolesService],
})
export class RolesModule {}
