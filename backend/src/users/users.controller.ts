import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpStatus,
  HttpCode,
} from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse } from "@nestjs/swagger";
import { UsersService } from "./users.service";
import { User } from "./user.entity";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
import { QueryUserDto } from "./dto/query-user.dto";
// No longer need to import guards here
import { Roles } from "../auth/decorators/roles.decorator";

@ApiTags("users")
@Controller("users")
// REMOVE the @UseGuards decorator from here
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @Roles("admin") // Only admins can create users
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Criar utilizador" })
  @ApiResponse({ status: 200, description: "Criado com sucesso" })
  create(@Body() createUserDto: CreateUserDto): Promise<User> {
    return this.usersService.create(createUserDto);
  }

  @Get()
  @ApiOperation({ summary: "Obter lista de utilizadores" })
  @ApiResponse({
    status: 200,
    description: "Obtenção com sucesso",
    type: [User],
  })
  findAll(@Query() query: QueryUserDto & { isPublic?: string }) {
    const findOptions: any = {};
    if (query.id) findOptions.id = query.id;
    if (query.username) findOptions.username = query.username;
    if (query.email) findOptions.email = query.email;
    // Filtrar por perfis públicos se o parâmetro for 'true'
    if (query.isPublic === "true") {
      findOptions.isProfilePublic = true;
    }
    return this.usersService.findAll(findOptions);
  }

  @Get(":id")
  @ApiOperation({ summary: "Obter utilizador por ID" })
  @ApiResponse({ status: 200, description: "Obtenção com sucesso" })
  findOne(@Param("id") id: string): Promise<User> {
    return this.usersService.findOne(+id);
  }

  // Add a new dedicated endpoint for status updates
  @Patch(":id/status")
  @Roles("admin")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: "Atualizar o estado de um utilizador (ativo/inativo)",
  })
  updateStatus(@Param("id") id: string, @Body("isActive") isActive: boolean) {
    return this.usersService.updateStatus(+id, isActive);
  }

  @Patch(":id")
  @Roles("admin") // Only admins can update users
  @ApiOperation({ summary: "Atualizar utilizador" })
  @ApiResponse({ status: 200, description: "Atualizado com sucesso" })
  update(@Param("id") id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.usersService.update(+id, updateUserDto);
  }

  @Delete(":id")
  @Roles("admin") // Only admins can delete users
  @ApiOperation({ summary: "Eliminar utilizador" })
  @ApiResponse({ status: 200, description: "Eliminado com sucesso" })
  remove(@Param("id") id: string): Promise<void> {
    return this.usersService.remove(+id);
  }

  @Get(":id/menus")
  @ApiOperation({ summary: "Obter menus do utilizador" })
  @ApiResponse({ status: 200, description: "Obtenção com sucesso" })
  getUserMenus(@Param("id") id: string) {
    return this.usersService.getUserMenus(+id);
  }
}
