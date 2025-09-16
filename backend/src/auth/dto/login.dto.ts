import { ApiProperty } from "@nestjs/swagger";
import { IsString, IsNotEmpty } from "class-validator"; // Import decorators

export class LoginDto {
  @ApiProperty({ description: "Nome de utilizador" })
  @IsString()
  @IsNotEmpty()
  username: string;

  @ApiProperty({ description: "Palavra-passe" })
  @IsString()
  @IsNotEmpty()
  password: string;
}
