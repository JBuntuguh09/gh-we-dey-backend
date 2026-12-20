import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { User } from 'src/auth/entities/user.entity';
import { AdminOnly } from 'src/common/decorators/admin-only.decorators';
import { CurrentUser } from 'src/common/decorators/current-user.decorators';
import { ApprovalService } from './approval.service';
import { FilterApprovalDto } from './dto/filter-approval.dto';
import { UpdateApprovalDto } from './dto/update-approval.dto';

@ApiTags('Approval')
@Controller('approval')
@AdminOnly()
export class ApprovalController {
  constructor(private readonly approvalService: ApprovalService) {}

  @Get()
  @ApiOperation({ summary: 'List approvals (newest first)' })
  findAll(@Query() filter: FilterApprovalDto) {
    return this.approvalService.findAll(filter);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get an approval by ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.approvalService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Approve or reject a pending word' })
  review(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateApprovalDto,
    @CurrentUser() admin: User,
  ) {
    return this.approvalService.review(id, dto, admin);
  }
}
