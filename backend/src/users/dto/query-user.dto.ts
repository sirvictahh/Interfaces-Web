import { IsOptional, IsString, IsNumberString } from "class-validator";
import { ApiPropertyOptional } from "@nestjs/swagger";

export class QueryUserDto {
  @IsOptional()
  @IsNumberString()
  @ApiPropertyOptional({ description: "ID do utilizador" })
  id?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ description: "Nome de utilizador" })
  username?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ description: "E-mail" })
  email?: string;
}
