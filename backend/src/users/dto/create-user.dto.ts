import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  IsString,
  IsEmail,
  MinLength,
  IsOptional,
  IsArray,
  IsNumber,
} from "class-validator";

export class CreateUserDto {
  @ApiProperty({ description: "Nome de utilizador" })
  @IsString()
  @MinLength(3)
  username: string;

  @ApiProperty({ description: "E-mail" })
  @IsEmail()
  email: string;

  @ApiProperty({ description: "Palavra-passe" })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiPropertyOptional({
    description: "Lista de IDs de papéis a serem atribuídos ao utilizador",
    type: [Number],
  })
  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  roleIds?: number[];
}
