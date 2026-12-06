import { OmitType, PartialType } from '@nestjs/swagger';
import { CreateReferenceDto } from './create-reference.dto';

/** The creator is fixed once created. */
export class UpdateReferenceDto extends PartialType(
  OmitType(CreateReferenceDto, ['createdBy'] as const),
) {}
