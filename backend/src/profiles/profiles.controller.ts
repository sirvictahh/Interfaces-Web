import {
  Controller,
  Get,
  Param,
  Patch,
  Body,
  Request,
  Post,
} from "@nestjs/common";
import { ProfilesService } from "./profiles.service";
import { ApiTags, ApiOperation } from "@nestjs/swagger";
import { UpdateProfileDto } from "./dto/update-profile.dto";

@ApiTags("profiles")
@Controller("profiles")
export class ProfilesController {
  constructor(private readonly profilesService: ProfilesService) {}

  @Get(":username")
  @ApiOperation({ summary: "Obter perfil público de um utilizador" })
  getProfile(@Param("username") username: string, @Request() req) {
    const likerId = req.user?.id;
    return this.profilesService.getPublicProfile(username, likerId);
  }

  @Patch("me")
  @ApiOperation({
    summary: "Atualizar as configurações do perfil do utilizador logado",
  })
  updateMyProfile(@Request() req, @Body() updateProfileDto: UpdateProfileDto) {
    const userId = req.user.id;
    return this.profilesService.updateMyProfile(userId, updateProfileDto);
  }

  @Post(":username/comments")
  @ApiOperation({ summary: "Adicionar um comentário a um perfil" })
  addComment(
    @Param("username") username: string,
    @Request() req,
    @Body("content") content: string,
  ) {
    const authorId = req.user.id;
    return this.profilesService.addComment(username, authorId, content);
  }

  @Post(":username/like")
  @ApiOperation({ summary: "Adicionar ou remover um like de um perfil" })
  toggleLike(@Param("username") username: string, @Request() req) {
    const likerId = req.user.id;
    return this.profilesService.toggleLike(username, likerId);
  }
}
