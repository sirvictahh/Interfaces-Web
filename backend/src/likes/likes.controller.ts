import {
  Controller,
  Post,
  Param,
  Request,
  HttpCode,
  HttpStatus,
} from "@nestjs/common";
import { LikesService } from "./likes.service";
import { ApiTags, ApiOperation } from "@nestjs/swagger";

@ApiTags("likes")
@Controller("profiles/:username/like")
export class LikesController {
  constructor(private readonly likesService: LikesService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Adicionar ou remover um like de um perfil" })
  toggleLike(@Param("username") username: string, @Request() req) {
    const likerId = req.user.id;
    return this.likesService.toggleLike(username, likerId);
  }
}
