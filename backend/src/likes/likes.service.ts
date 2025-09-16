import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Like } from "./likes.entity";
import { User } from "../users/user.entity";

@Injectable()
export class LikesService {
  constructor(
    @InjectRepository(Like)
    private likesRepository: Repository<Like>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async toggleLike(profileUsername: string, likerId: number) {
    const profileOwner = await this.usersRepository.findOneBy({
      username: profileUsername,
    });
    if (!profileOwner) {
      throw new NotFoundException("Utilizador do perfil não encontrado");
    }

    if (!profileOwner.isProfilePublic) {
      throw new ForbiddenException("Não pode dar like num perfil privado");
    }

    const liker = await this.usersRepository.findOneBy({ id: likerId });
    if (!liker) {
      throw new NotFoundException("Utilizador que deu o like não encontrado");
    }

    const existingLike = await this.likesRepository.findOne({
      where: {
        liker: { id: likerId },
        profileOwner: { id: profileOwner.id },
      },
    });

    if (existingLike) {
      // Se já existe um like, remove-o
      await this.likesRepository.remove(existingLike);
      const likesCount = await this.likesRepository.count({
        where: { profileOwner: { id: profileOwner.id } },
      });
      return { liked: false, likesCount };
    } else {
      // Se não existe, cria um novo like
      const newLike = this.likesRepository.create({
        liker,
        profileOwner,
      });
      await this.likesRepository.save(newLike);
      const likesCount = await this.likesRepository.count({
        where: { profileOwner: { id: profileOwner.id } },
      });
      return { liked: true, likesCount };
    }
  }
}
