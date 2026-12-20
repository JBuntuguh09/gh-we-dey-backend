import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from 'src/auth/entities/user.entity';
import { ApprovalStatus, StatusType } from 'src/common/enum/enums.enum';
import { Dictionary } from 'src/dictionary/entities/dictionary.entity';
import { FilterApprovalDto } from './dto/filter-approval.dto';
import { UpdateApprovalDto } from './dto/update-approval.dto';
import { Approval } from './entities/approval.entity';

const RELATIONS = { dictionary: { language: true }, requestedBy: true };

@Injectable()
export class ApprovalService {
  constructor(
    @InjectRepository(Approval)
    private readonly approvalRepo: Repository<Approval>,
  ) {}

  async findAll(filter: FilterApprovalDto) {
    const { status, page, limit } = filter;
    const [data, total] = await this.approvalRepo.findAndCount({
      where: { status },
      relations: RELATIONS,
      order: { id: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, total, page, limit, lastPage: Math.ceil(total / limit) };
  }

  async findOne(id: number) {
    const approval = await this.approvalRepo.findOne({
      where: { id },
      relations: RELATIONS,
    });
    if (!approval)
      throw new NotFoundException(`Approval with ID ${id} not found`);
    return approval;
  }

  /** Approving publishes the word; rejecting makes it inactive. */
  async review(id: number, dto: UpdateApprovalDto, admin: User) {
    const { dictionaryId } = await this.findOne(id);

    await this.approvalRepo.manager.transaction(async (manager) => {
      // Matching on Pending lets only one of two simultaneous reviews through
      const { affected } = await manager.update(
        Approval,
        { id, status: ApprovalStatus.PENDING },
        {
          status: dto.status,
          comment: dto.comment,
          reviewedBy: admin.username,
          reviewedAt: new Date(),
        },
      );
      if (!affected)
        throw new ConflictException('This approval has already been reviewed');

      await manager.update(
        Dictionary,
        { id: dictionaryId },
        {
          status:
            dto.status === ApprovalStatus.APPROVED
              ? StatusType.Active
              : StatusType.Inactive,
          updatedBy: admin.username,
        },
      );
    });

    return this.findOne(id);
  }
}
