import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  IsString,
  IsOptional,
  IsBoolean,
  IsArray,
  IsNumber,
} from "class-validator";

export class CreateRoleDto {
  @ApiProperty({ description: "Nome do papel" })
  @IsString()
  name: string;

  @ApiProperty({ description: "Código único do papel" })
  @IsString()
  code: string;

  @ApiPropertyOptional({ description: "Descrição do papel" })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ description: "Estado do papel", default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiPropertyOptional({
    description: "Lista de IDs de menus associados",
    type: [Number],
  })
  @IsArray()
  @IsNumber({}, { each: true })
  @IsOptional()
  menuIds?: number[];
}
