import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Not, Repository } from "typeorm";
import { User } from "../users/user.entity";
import { BusinessException } from "../common/exceptions/business.exception";
import { UpdateProfileDto } from "./dto/update-profile.dto";
import * as bcrypt from "bcrypt";
import { Comment } from "../comments/comments.entity";
import { Like } from "../likes/likes.entity";

@Injectable()
export class ProfilesService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Comment)
    private commentsRepository: Repository<Comment>,
    @InjectRepository(Like)
    private likesRepository: Repository<Like>,
  ) {}

  async getPublicProfile(username: string, currentUserId?: number) {
    const profileOwner = await this.usersRepository.findOne({
      where: { username, isProfilePublic: true },
    });

    if (!profileOwner) {
      throw new BusinessException({
        code: 404,
        message: "Perfil não encontrado ou é privado.",
      });
    }

    const comments = await this.commentsRepository.find({
      where: { profileOwner: { id: profileOwner.id } },
      relations: ["author"],
      order: { createdAt: "DESC" },
    });

    const likesCount = await this.likesRepository.count({
      where: { profileOwner: { id: profileOwner.id } },
    });

    let liked = false;
    if (currentUserId) {
      const like = await this.likesRepository.findOne({
        where: {
          profileOwner: { id: profileOwner.id },
          liker: { id: currentUserId },
        },
      });
      liked = !!like;
    }

    const { ...result } = profileOwner;
    return {
      ...result,
      avatar: profileOwner.avatar,
      comments,
      likesCount,
      liked,
    };
  }

  async updateMyProfile(userId: number, updateProfileDto: UpdateProfileDto) {
    const user = await this.usersRepository
      .createQueryBuilder("user")
      .addSelect("user.password")
      .where("user.id = :id", { id: userId })
      .getOne();

    if (!user) {
      throw new BusinessException({
        code: 404,
        message: "Utilizador não encontrado.",
      });
    }

    // --- START: Add validation for unique username and email ---
    if (
      updateProfileDto.username &&
      updateProfileDto.username !== user.username
    ) {
      const existingUser = await this.usersRepository.findOne({
        where: { username: updateProfileDto.username, id: Not(userId) },
      });
      if (existingUser) {
        throw new BusinessException({
          code: 409,
          message: "Este nome de utilizador já está em uso.",
        });
      }
      user.username = updateProfileDto.username;
    }

    if (updateProfileDto.email && updateProfileDto.email !== user.email) {
      const existingUser = await this.usersRepository.findOne({
        where: { email: updateProfileDto.email, id: Not(userId) },
      });
      if (existingUser) {
        throw new BusinessException({
          code: 409,
          message: "Este e-mail já está em uso.",
        });
      }
      user.email = updateProfileDto.email;
    }
    // --- END: Add validation ---

    if (updateProfileDto.newPassword) {
      if (!updateProfileDto.oldPassword) {
        throw new BusinessException({
          code: 400,
          message: "A palavra-passe antiga é necessária para definir uma nova.",
        });
      }
      const isPasswordValid = await bcrypt.compare(
        updateProfileDto.oldPassword,
        user.password,
      );
      if (!isPasswordValid) {
        throw new BusinessException({
          code: 400,
          message: "A palavra-passe antiga está incorreta.",
        });
      }
      user.password = await bcrypt.hash(updateProfileDto.newPassword, 10);
    }

    // These are now handled above, so we can remove them from here.
    // if (updateProfileDto.username) user.username = updateProfileDto.username;
    // if (updateProfileDto.email) user.email = updateProfileDto.email;
    if (updateProfileDto.avatar) user.avatar = updateProfileDto.avatar;
    if (updateProfileDto.isProfilePublic !== undefined) {
      user.isProfilePublic = updateProfileDto.isProfilePublic;
    }

    await this.usersRepository.save(user);
    const { ...result } = user;
    return result;
  }

  async addComment(profileUsername: string, authorId: number, content: string) {
    const profileOwner = await this.usersRepository.findOneBy({
      username: profileUsername,
    });
    if (!profileOwner) {
      throw new BusinessException({
        code: 404,
        message: "Perfil não encontrado.",
      });
    }

    const author = await this.usersRepository.findOneBy({ id: authorId });
    if (!author) {
      throw new BusinessException({
        code: 404,
        message: "Autor não encontrado.",
      });
    }

    const comment = this.commentsRepository.create({
      content,
      author,
      profileOwner,
    });

    return this.commentsRepository.save(comment);
  }

  async toggleLike(profileUsername: string, likerId: number) {
    const profileOwner = await this.usersRepository.findOneBy({
      username: profileUsername,
    });
    if (!profileOwner) {
      throw new BusinessException({
        code: 404,
        message: "Perfil não encontrado.",
      });
    }

    const liker = await this.usersRepository.findOneBy({ id: likerId });
    if (!liker) {
      throw new BusinessException({
        code: 404,
        message: 'Utilizador que deu "like" não encontrado.',
      });
    }

    const existingLike = await this.likesRepository.findOne({
      where: { profileOwner: { id: profileOwner.id }, liker: { id: likerId } },
    });

    if (existingLike) {
      await this.likesRepository.remove(existingLike);
    } else {
      const newLike = this.likesRepository.create({ profileOwner, liker });
      await this.likesRepository.save(newLike);
    }

    const likesCount = await this.likesRepository.count({
      where: { profileOwner: { id: profileOwner.id } },
    });
    return { likesCount, liked: !existingLike };
  }
}
