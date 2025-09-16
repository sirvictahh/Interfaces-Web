import { IsEmail, IsNotEmpty, IsString, MinLength } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class RegisterDto {
  @ApiProperty({ description: "Nome de utilizador" })
  @IsNotEmpty({ message: "O nome de utilizador não pode estar vazio" })
  @IsString()
  username: string;

  @ApiProperty({ description: "E-mail" })
  @IsNotEmpty({ message: "O e-mail não pode estar vazio" })
  @IsEmail({}, { message: "O formato do e-mail não é correcto" })
  email: string;

  @ApiProperty({ description: "Palavra-passe" })
  @IsNotEmpty({ message: "A palavra-passe não pode estar vazia" })
  @MinLength(6, {
    message:
      "O comprimento da palavra-passe não pode ser inferior a 6 caracteres",
  })
  password: string;
}
