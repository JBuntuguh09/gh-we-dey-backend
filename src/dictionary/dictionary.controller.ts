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
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { User } from 'src/auth/entities/user.entity';
import { CurrentUser } from 'src/common/decorators/current-user.decorators';
import { JwtAuthGuard } from 'src/common/gaurds/jwt-auth.guard';
import { DictionaryService } from './dictionary.service';
import {
  CreateDictionaryDto,
  FilterDictionaryDto,
} from './dto/create-dictionary.dto';
import { UpdateDictionaryDto } from './dto/update-dictionary.dto';

@ApiTags('Dictionary')
@Controller('dictionary')
@UsePipes(new ValidationPipe({ whitelist: true, transform: true }))
export class DictionaryController {
  constructor(private readonly dictionaryService: DictionaryService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Add an entry (Pending until approved, unless by an admin)',
  })
  create(@Body() dto: CreateDictionaryDto, @CurrentUser() user: User) {
    return this.dictionaryService.create(dto, user);
  }

  @Get()
  @ApiOperation({ summary: 'List / search entries (sorted by word)' })
  findAll(@Query() filter: FilterDictionaryDto) {
    return this.dictionaryService.findAll(filter);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get an entry by ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.dictionaryService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Update an entry (non-admins: own pending words only)',
  })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateDictionaryDto,
    @CurrentUser() user: User,
  ) {
    return this.dictionaryService.update(id, dto, user);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Delete an entry (non-admins: own pending words only)',
  })
  remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: User) {
    return this.dictionaryService.remove(id, user);
  }
}
