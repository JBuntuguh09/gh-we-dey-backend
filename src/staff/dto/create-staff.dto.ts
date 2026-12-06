import { ApiProperty, ApiPropertyOptional, OmitType } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayUnique,
  IsArray,
  IsDateString,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import {
  EmploymentTypeEnum,
  StaffTypeEnum,
  StatusType,
} from 'src/common/enum/enums.enum';
import { CreatePersonDto } from 'src/person/dto/create-person.dto';
import { StaffReferenceDto } from 'src/references/dto/create-reference.dto';

/** Query strings arrive as "1,4", "1" or ["1","4"] */
const toIntArray = ({ value }: { value: unknown }) =>
  (Array.isArray(value) ? value : String(value).split(','))
    .map((v) => String(v).trim())
    .filter((v) => v !== '')
    .map(Number);

export class CreateStaffDto {
  @ApiPropertyOptional({
    example: 'STF-000001',
    description: 'Auto-generated when omitted',
  })
  @IsOptional()
  @IsString()
  code?: string;

  @ApiProperty({ type: () => CreatePersonDto })
  @ValidateNested()
  @Type(() => CreatePersonDto)
  person!: CreatePersonDto;

  @ApiPropertyOptional({ enum: StaffTypeEnum, example: StaffTypeEnum.DOCTOR })
  @IsOptional()
  @IsEnum(StaffTypeEnum)
  staffType?: StaffTypeEnum;

  @ApiPropertyOptional({
    example:
      'Family physician with 10 years of experience in primary care and chronic disease management.',
    description: 'Profile description / bio',
  })
  @IsOptional()
  @IsString()
  about?: string;

  @ApiPropertyOptional({ example: 'Senior Medical Officer' })
  @IsOptional()
  @IsString()
  jobTitle?: string;

  @ApiPropertyOptional({ example: 'Outpatient' })
  @IsOptional()
  @IsString()
  department?: string;

  @ApiPropertyOptional({ example: 'General Practice' })
  @IsOptional()
  @IsString()
  specialization?: string;

  @ApiPropertyOptional({ example: 'MDC/RN/12345' })
  @IsOptional()
  @IsString()
  licenseNumber?: string;

  @ApiPropertyOptional({ example: '2027-12-31' })
  @IsOptional()
  @IsDateString()
  licenseExpiryDate?: string;

  @ApiPropertyOptional({
    enum: EmploymentTypeEnum,
    example: EmploymentTypeEnum.FULL_TIME,
  })
  @IsOptional()
  @IsEnum(EmploymentTypeEnum)
  employmentType?: EmploymentTypeEnum;

  @ApiPropertyOptional({ example: '2026-01-15' })
  @IsOptional()
  @IsDateString()
  hireDate?: string;

  @ApiPropertyOptional({ example: null })
  @IsOptional()
  @IsDateString()
  terminationDate?: string;

  @ApiPropertyOptional({ example: 8500 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  salary?: number;

  @ApiPropertyOptional({ example: 'Ama Mensah' })
  @IsOptional()
  @IsString()
  emergencyContactName?: string;

  @ApiPropertyOptional({ example: '+233244000000' })
  @IsOptional()
  @IsString()
  emergencyContactPhone?: string;

  @ApiPropertyOptional({ example: 'Available for night shifts' })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({
    type: [Number],
    example: [1, 3],
    description: 'Organizations this staff member belongs to',
  })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @Type(() => Number)
  @IsInt({ each: true })
  organizationIds?: number[];

  @ApiPropertyOptional({
    type: [Number],
    example: [1, 2],
    description: 'Meeting modes this staff member offers',
  })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @Type(() => Number)
  @IsInt({ each: true })
  meetingModeIds?: number[];

  @ApiPropertyOptional({
    type: [Number],
    example: [1, 4],
    description:
      'Languages this staff member speaks (replaces the set on update; [] clears)',
  })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @Type(() => Number)
  @IsInt({ each: true })
  languageIds?: number[];

  @ApiPropertyOptional({
    type: [StaffReferenceDto],
    example: [
      {
        name: 'Kumasi Hospital',
        type: 'Education',
        roleName: 'Degree',
        startDate: '2024-01-15',
        endDate: '2025-06-30',
      },
    ],
    description:
      'Education / work references. On update the list replaces the current one: entries with an id are updated, entries without one are added, and references left out are deleted. [] removes all',
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => StaffReferenceDto)
  references?: StaffReferenceDto[];

  @ApiPropertyOptional({ example: 2 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  branchId?: number;

  @ApiPropertyOptional({ enum: StatusType, example: StatusType.Active })
  @IsOptional()
  @IsEnum(StatusType)
  status?: StatusType;

  @ApiPropertyOptional({ example: 'admin' })
  @IsOptional()
  @IsString()
  createdBy?: string;
}

/** Staff fields without the nested person — used when the person already exists or is created elsewhere (e.g. user registration). */
export class StaffProfileDto extends OmitType(CreateStaffDto, [
  'person',
] as const) {}

/** Replaces the full set of meeting modes; an empty array clears them. */
export class SetStaffMeetingModesDto {
  @ApiProperty({ type: [Number], example: [1, 2] })
  @IsArray()
  @ArrayUnique()
  @Type(() => Number)
  @IsInt({ each: true })
  meetingModeIds!: number[];
}

export class FilterStaffDto {
  @ApiPropertyOptional({
    example: 'Mensah',
    description:
      'Searches code, name, email, phone, job title, department, license number, and notes (case-insensitive, partial match)',
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ enum: StaffTypeEnum })
  @IsOptional()
  @IsEnum(StaffTypeEnum)
  staffType?: StaffTypeEnum;

  @ApiPropertyOptional({ enum: EmploymentTypeEnum })
  @IsOptional()
  @IsEnum(EmploymentTypeEnum)
  employmentType?: EmploymentTypeEnum;

  @ApiPropertyOptional({ example: 'Outpatient' })
  @IsOptional()
  @IsString()
  department?: string;

  @ApiPropertyOptional({ example: 'General Practice' })
  @IsOptional()
  @IsString()
  specialization?: string;

  @ApiPropertyOptional({ enum: StatusType })
  @IsOptional()
  @IsEnum(StatusType)
  status?: StatusType;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  organizationId?: number;

  @ApiPropertyOptional({ example: 2 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  branchId?: number;

  @ApiPropertyOptional({
    type: [Number],
    example: [2, 4],
    description:
      'Only staff who offer ANY of these meeting modes. Send as meetingModeIds=2,4 or meetingModeIds=2&meetingModeIds=4',
  })
  @IsOptional()
  @Transform(toIntArray)
  @IsArray()
  @IsInt({ each: true })
  meetingModeIds?: number[];

  @ApiPropertyOptional({
    type: [Number],
    example: [1, 4],
    description:
      'Only staff who speak ANY of these languages. Send as languageIds=1,4 or languageIds=1&languageIds=4',
  })
  @IsOptional()
  @Transform(toIntArray)
  @IsArray()
  @IsInt({ each: true })
  languageIds?: number[];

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
