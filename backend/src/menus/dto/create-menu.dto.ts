import { ApiProperty } from "@nestjs/swagger";
import { IsString, IsOptional, IsNumber, IsBoolean } from "class-validator";

export class CreateMenuDto {
  @ApiProperty({ description: "Nome do menu" })
  @IsString()
  name: string;

  @ApiProperty({ description: "Caminho do menu", required: false })
  @IsString()
  @IsOptional()
  path?: string;

  @ApiProperty({ description: "Ícone do menu", required: false })
  @IsString()
  @IsOptional()
  icon?: string;

  @ApiProperty({ description: "ID do menu pai", required: false, default: 0 })
  @IsNumber()
  @IsOptional()
  parentId: number = 0;

  @ApiProperty({ description: "Ordem" })
  @IsNumber()
  order: number;

  @ApiProperty({ description: "Estado do menu", default: true })
  @IsBoolean()
  @IsOptional()
  status: boolean = true;

  @ApiProperty({ description: "Tipo de menu", enum: ["menu", "button"] })
  @IsString()
  type: "menu" | "button";

  @ApiProperty({ description: "Caminho do componente", required: false })
  @IsString()
  @IsOptional()
  component?: string;
}
