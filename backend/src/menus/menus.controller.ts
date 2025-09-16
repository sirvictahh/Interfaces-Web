import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseFilters,
} from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse } from "@nestjs/swagger";
import { MenusService } from "./menus.service";
import { Menu } from "./menu.entity";
import { CreateMenuDto } from "./dto/create-menu.dto";
import { UpdateMenuDto } from "./dto/update-menu.dto";
import { HttpExceptionFilter } from "../common/filters/http-exception.filter";

@ApiTags("menus")
@Controller("menus")
@UseFilters(HttpExceptionFilter)
export class MenusController {
  constructor(private readonly menusService: MenusService) {}

  @Get()
  @ApiOperation({ summary: "Obter árvore de menus" })
  @ApiResponse({
    status: 200,
    description: "Obtenção com sucesso",
    type: [Menu],
  })
  findAll(): Promise<Menu[]> {
    return this.menusService.findAll();
  }

  @Post()
  @ApiOperation({ summary: "Criar menu" })
  @ApiResponse({ status: 201, description: "Criado com sucesso", type: Menu })
  create(@Body() createMenuDto: CreateMenuDto): Promise<Menu> {
    return this.menusService.create(createMenuDto);
  }

  @Put(":id")
  @ApiOperation({ summary: "Atualizar menu" })
  @ApiResponse({
    status: 200,
    description: "Atualizado com sucesso",
    type: Menu,
  })
  update(
    @Param("id") id: string,
    @Body() updateMenuDto: UpdateMenuDto,
  ): Promise<Menu> {
    return this.menusService.update(+id, updateMenuDto);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Eliminar menu" })
  @ApiResponse({ status: 200, description: "Eliminado com sucesso" })
  async remove(@Param("id") id: string): Promise<void> {
    return this.menusService.remove(+id);
  }
}
