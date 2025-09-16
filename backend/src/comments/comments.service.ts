import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Comment } from "./comments.entity";
import { User } from "../users/user.entity";
import { CreateCommentDto } from "./dto/create-comment.dto";

@Injectable()
export class CommentsService {
  constructor(
    @InjectRepository(Comment)
    private commentsRepository: Repository<Comment>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async createComment(
    profileUsername: string,
    authorId: number,
    createCommentDto: CreateCommentDto,
  ) {
    const profileOwner = await this.usersRepository.findOneBy({
      username: profileUsername,
    });
    if (!profileOwner) {
      throw new NotFoundException("Utilizador do perfil não encontrado");
    }

    if (!profileOwner.isProfilePublic) {
      throw new ForbiddenException("Não pode comentar num perfil privado");
    }

    const author = await this.usersRepository.findOneBy({ id: authorId });
    if (!author) {
      throw new NotFoundException("Autor do comentário não encontrado");
    }

    const newComment = this.commentsRepository.create({
      ...createCommentDto,
      author,
      profileOwner,
    });

    await this.commentsRepository.save(newComment);

    // Retornar uma versão segura do comentário
    return {
      id: newComment.id,
      content: newComment.content,
      createdAt: newComment.createdAt,
      author: {
        id: author.id,
        username: author.username,
      },
    };
  }
}
