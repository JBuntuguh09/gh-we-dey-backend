import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString } from 'class-validator';
import { ApprovalStatus } from 'src/common/enum/enums.enum';

const DECISIONS = [ApprovalStatus.APPROVED, ApprovalStatus.REJECTED] as const;

/** An admin's decision */
export class UpdateApprovalDto {
  @ApiProperty({ enum: DECISIONS, example: ApprovalStatus.APPROVED })
  @IsIn(DECISIONS)
  status!: (typeof DECISIONS)[number];

  @ApiPropertyOptional({ example: 'Definition is correct' })
  @IsOptional()
  @IsString()
  comment?: string;
}
