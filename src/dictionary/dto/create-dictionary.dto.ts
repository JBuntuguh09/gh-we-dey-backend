import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { PartOfSpeechEnum, StatusType } from 'src/common/enum/enums.enum';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CreateDictionaryDto {
  @ApiProperty({ example: 'papa' })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  word!: string;

  @ApiProperty({ example: 'A male parent' })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  definition!: string;

  @ApiProperty({ example: 1, description: 'Language the word belongs to' })
  @Type(() => Number)
  @IsInt()
  languageId!: number;

  @ApiPropertyOptional({
    example: 'father',
    description: 'English equivalent',
  })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(255)
  translation?: string;

  @ApiPropertyOptional({
    enum: PartOfSpeechEnum,
    example: PartOfSpeechEnum.NOUN,
  })
  @IsOptional()
  @IsEnum(PartOfSpeechEnum)
  partOfSpeech?: PartOfSpeechEnum;

  @ApiPropertyOptional({ example: 'pa-pa' })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(150)
  pronunciation?: string;

  @ApiPropertyOptional({ description: 'Example sentence using the word' })
  @IsOptional()
  @Transform(trim)
  @IsString()
  example?: string;

  @ApiPropertyOptional({
    enum: StatusType,
    example: StatusType.Active,
    description: 'Admins only; other users always create Pending words',
  })
  @IsOptional()
  @IsEnum(StatusType)
  status?: StatusType;
}

export class FilterDictionaryDto {
  @ApiPropertyOptional({
    example: 'papa',
    description: 'Searches word, translation and definition',
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  languageId?: number;

  @ApiPropertyOptional({ enum: PartOfSpeechEnum })
  @IsOptional()
  @IsEnum(PartOfSpeechEnum)
  partOfSpeech?: PartOfSpeechEnum;

  @ApiPropertyOptional({ enum: StatusType, default: StatusType.Active })
  @IsOptional()
  @IsEnum(StatusType)
  status?: StatusType;

  @ApiPropertyOptional({ example: 1, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @ApiPropertyOptional({ example: 20, default: 20, maximum: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit: number = 20;
}
