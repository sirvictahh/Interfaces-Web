import {
  IsOptional,
  IsEmail,
  IsBoolean,
  IsArray,
  IsNumber,
  IsString,
} from "class-validator";
import { ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";

export class UpdateUserDto {
  @IsOptional()
  @IsEmail()
  @ApiPropertyOptional({ description: "E-mail" })
  email?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({
    description: "URL ou Base64 do avatar do utilizador",
  })
  avatar?: string;

  @IsOptional()
  @IsBoolean()
  @ApiPropertyOptional({ description: "Está ativo" })
  isActive?: boolean;

  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  @Type(() => Number)
  @ApiPropertyOptional({
    description: "Lista de IDs de papéis",
    type: [Number],
  })
  roleIds?: number[];

  @IsOptional()
  @IsBoolean()
  @ApiPropertyOptional({
    description: "Define se o perfil do utilizador é público",
  })
  isProfilePublic?: boolean;
}
