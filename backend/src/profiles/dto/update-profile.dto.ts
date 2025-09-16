import { ApiProperty } from "@nestjs/swagger";
import {
  IsBoolean,
  IsOptional,
  IsString,
  IsEmail,
  MinLength,
} from "class-validator";

export class UpdateProfileDto {
  @ApiProperty({ description: "Novo nome de utilizador", required: false })
  @IsString()
  @IsOptional()
  username?: string;

  @ApiProperty({ description: "Novo e-mail", required: false })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiProperty({
    description: "URL ou Base64 da imagem de perfil",
    required: false,
  })
  @IsString()
  @IsOptional()
  avatar?: string;

  @ApiProperty({ description: "Palavra-passe antiga", required: false })
  @IsString()
  @IsOptional()
  oldPassword?: string;

  @ApiProperty({ description: "Nova palavra-passe", required: false })
  @IsString()
  @MinLength(6, {
    message: "A nova palavra-passe deve ter pelo menos 6 caracteres.",
  })
  @IsOptional()
  newPassword?: string;

  @ApiProperty({
    description: "Define se o perfil do utilizador é público",
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  isProfilePublic?: boolean;
}
