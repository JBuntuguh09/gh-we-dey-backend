import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
import { StatusType } from 'src/common/enum/enums.enum';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** The reference itself, without its owner. */
export class ReferenceDetailsDto {
  @ApiProperty({ example: 'Kumasi Hospital' })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  name!: string;

  @ApiPropertyOptional({ example: 'Graduated with honours' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    example: 'Education',
    description: 'e.g. Education, Work Experience, Certification',
  })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(100)
  type?: string;

  @ApiPropertyOptional({
    example: 'Degree',
    description: 'Role, position or qualification',
  })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(150)
  roleName?: string;

  @ApiPropertyOptional({
    example: '2024-01-15',
    description: 'YYYY-MM-DD. Send null on update to clear',
  })
  @IsOptional()
  @Matches(DATE, { message: 'startDate must be YYYY-MM-DD' })
  startDate?: string;

  @ApiPropertyOptional({
    example: '2025-06-30',
    description:
      'YYYY-MM-DD, on/after startDate. Empty means ongoing. Send null on update to clear',
  })
  @IsOptional()
  @Matches(DATE, { message: 'endDate must be YYYY-MM-DD' })
  endDate?: string;
}

/** One entry of a staff member's `references` list. */
export class StaffReferenceDto extends ReferenceDetailsDto {
  @ApiPropertyOptional({
    example: 4,
    description:
      'On staff update: id of an existing reference to keep/update. Omit for a new one',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  id?: number;
}

/** POST /references */
export class CreateReferenceDto extends ReferenceDetailsDto {
  @ApiProperty({ example: 3, description: 'Staff member it belongs to' })
  @Type(() => Number)
  @IsInt()
  staffId!: number;

  @ApiPropertyOptional({ enum: StatusType, example: StatusType.Active })
  @IsOptional()
  @IsEnum(StatusType)
  status?: StatusType;

  @ApiPropertyOptional({ example: 'admin' })
  @IsOptional()
  @IsString()
  createdBy?: string;
}

export class FilterReferenceDto {
  @ApiPropertyOptional({
    example: 'kumasi',
    description: 'Searches name, description and role name',
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    example: 3,
    description: 'References of this staff member',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  staffId?: number;

  @ApiPropertyOptional({ example: 'Education' })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional({ example: 'Degree' })
  @IsOptional()
  @IsString()
  roleName?: string;

  @ApiPropertyOptional({
    example: '2025-03-01',
    description:
      'Only references whose period covers this date (missing start/end count as open)',
  })
  @IsOptional()
  @Matches(DATE, { message: 'activeOn must be YYYY-MM-DD' })
  activeOn?: string;

  @ApiPropertyOptional({ enum: StatusType })
  @IsOptional()
  @IsEnum(StatusType)
  status?: StatusType;

  @ApiPropertyOptional({
    example: 1,
    description:
      'Pagination applies only when both page and limit are supplied.',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  page?: number;

  @ApiPropertyOptional({ example: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  limit?: number;
}
