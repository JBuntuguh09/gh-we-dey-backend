import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { User } from 'src/auth/entities/user.entity';
import { CurrentUser } from 'src/common/decorators/current-user.decorators';
import {
  CreateReferenceDto,
  FilterReferenceDto,
} from './dto/create-reference.dto';
import { UpdateReferenceDto } from './dto/update-reference.dto';
import { ReferencesService } from './references.service';

@ApiTags('References')
@Controller('references')
export class ReferencesController {
  constructor(private readonly referencesService: ReferencesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a reference' })
  create(@Body() dto: CreateReferenceDto, @CurrentUser() user: User) {
    return this.referencesService.create(dto, user);
  }

  @Get()
  @ApiOperation({
    summary: 'List references (latest start date first, then by name)',
  })
  findAll(@Query() filter: FilterReferenceDto) {
    return this.referencesService.findAll(filter);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.referencesService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateReferenceDto,
    @CurrentUser() user: User,
  ) {
    return this.referencesService.update(id, dto, user);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.referencesService.remove(id);
  }
}
