import { Controller, Post, Body, Param, Request } from "@nestjs/common";
import { CommentsService } from "./comments.service";
import { CreateCommentDto } from "./dto/create-comment.dto";
import { ApiTags, ApiOperation } from "@nestjs/swagger";

@ApiTags("comments")
@Controller("profiles/:username/comments")
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Post()
  @ApiOperation({ summary: "Adicionar um comentário a um perfil" })
  create(
    @Param("username") username: string,
    @Request() req,
    @Body() createCommentDto: CreateCommentDto,
  ) {
    const authorId = req.user.id;
    return this.commentsService.createComment(
      username,
      authorId,
      createCommentDto,
    );
  }
}
