import { OmitType, PartialType } from '@nestjs/swagger';
import { CreateLanguageDto } from './create-language.dto';

/** The creator is fixed once created. */
export class UpdateLanguageDto extends PartialType(
  OmitType(CreateLanguageDto, ['createdBy'] as const),
) {}
