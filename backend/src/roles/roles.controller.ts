import { Controller, Get, Post, Put, Body, Param, Patch } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse } from "@nestjs/swagger";
import { RolesService } from "./roles.service";
import { Role } from "./role.entity";
import { CreateRoleDto } from "./dto/create-role.dto";
import { UpdateRoleDto } from "./dto/update-role.dto";

@ApiTags("roles")
@Controller("roles")
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Post()
  @ApiOperation({ summary: "Criar papel" })
  @ApiResponse({ status: 200, description: "Criado com sucesso", type: Role })
  create(@Body() createRoleDto: CreateRoleDto): Promise<Role> {
    return this.rolesService.create(createRoleDto);
  }

  @Get()
  @ApiOperation({ summary: "Obter todos os papéis" })
  @ApiResponse({
    status: 200,
    description: "Obtenção com sucesso",
    type: [Role],
  })
  findAll(): Promise<Role[]> {
    return this.rolesService.findAll();
  }

  @Get(":id")
  @ApiOperation({ summary: "Obter papel por ID" })
  @ApiResponse({ status: 200, description: "Obtenção com sucesso", type: Role })
  findOne(@Param("id") id: string): Promise<Role> {
    return this.rolesService.findOne(+id);
  }

  @Put(":id")
  @ApiOperation({ summary: "Atualizar informações do papel" })
  @ApiResponse({
    status: 200,
    description: "Atualizado com sucesso",
    type: Role,
  })
  update(
    @Param("id") id: string,
    @Body() updateRoleDto: UpdateRoleDto,
  ): Promise<Role> {
    return this.rolesService.update(+id, updateRoleDto);
  }

  @Patch(":id/menus")
  @ApiOperation({ summary: "Atualizar menus do papel" })
  @ApiResponse({
    status: 200,
    description: "Atualizado com sucesso",
    type: Role,
  })
  updateRoleMenus(
    @Param("id") id: string,
    @Body("menuIds") menuIds: number[],
  ): Promise<Role> {
    return this.rolesService.updateRoleMenus(+id, menuIds);
  }
}
