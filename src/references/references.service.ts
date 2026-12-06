import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';
import { User } from 'src/auth/entities/user.entity';
import { StatusType } from 'src/common/enum/enums.enum';
import { Staff } from 'src/staff/entities/staff.entity';
import {
  CreateReferenceDto,
  FilterReferenceDto,
} from './dto/create-reference.dto';
import { UpdateReferenceDto } from './dto/update-reference.dto';
import { Reference } from './entities/reference.entity';

@Injectable()
export class ReferencesService {
  constructor(
    @InjectRepository(Reference)
    private readonly referenceRepo: Repository<Reference>,
  ) {}

  // ================= CREATE =================
  async create(dto: CreateReferenceDto, user?: User) {
    assertReferenceDates(dto.startDate, dto.endDate);
    await this.assertStaffExists(dto.staffId);

    const saved = await this.referenceRepo.save(
      this.referenceRepo.create({
        ...dto,
        status: dto.status ?? StatusType.Active,
        createdBy: dto.createdBy ?? this.actor(user),
      }),
    );
    return this.findOne(saved.id as number);
  }

  // ================= FIND ALL =================
  async findAll(filter: FilterReferenceDto) {
    const { staffId, search, type, roleName, activeOn, status, page, limit } =
      filter;

    const query = this.referenceRepo
      .createQueryBuilder('reference')
      .leftJoinAndSelect('reference.staff', 'staff')
      .leftJoinAndSelect('staff.person', 'person');

    if (staffId) query.andWhere('reference.staffId = :staffId', { staffId });

    if (search) {
      query.andWhere(
        new Brackets((qb) => {
          qb.where('reference.name ILIKE :search')
            .orWhere('reference.description ILIKE :search')
            .orWhere('reference.roleName ILIKE :search');
        }),
        { search: `%${search}%` },
      );
    }
    if (type) query.andWhere('reference.type ILIKE :type', { type });
    if (roleName)
      query.andWhere('reference.roleName ILIKE :roleName', { roleName });
    if (activeOn) {
      query
        .andWhere(
          '(reference.startDate IS NULL OR reference.startDate <= :activeOn)',
        )
        .andWhere(
          '(reference.endDate IS NULL OR reference.endDate >= :activeOn)',
        )
        .setParameter('activeOn', activeOn);
    }
    if (status && status !== StatusType.All)
      query.andWhere('reference.status = :status', { status });

    query
      .orderBy('reference.startDate', 'DESC', 'NULLS LAST')
      .addOrderBy('reference.name', 'ASC');

    if (page && limit) {
      query.skip((page - 1) * limit).take(limit);
      const [data, total] = await query.getManyAndCount();
      return { data, total, page, limit, lastPage: Math.ceil(total / limit) };
    }

    const data = await query.getMany();
    return { data, total: data.length };
  }

  // ================= FIND ONE =================
  async findOne(id: number) {
    const reference = await this.referenceRepo.findOne({
      where: { id },
      relations: ['staff', 'staff.person'],
    });
    if (!reference)
      throw new NotFoundException(`Reference with ID ${id} not found`);
    return reference;
  }

  // ================= UPDATE =================
  async update(id: number, dto: UpdateReferenceDto, user?: User) {
    const reference = await this.findOne(id);

    // Check the range the record will end up with (null clears a date)
    assertReferenceDates(
      dto.startDate !== undefined ? dto.startDate : reference.startDate,
      dto.endDate !== undefined ? dto.endDate : reference.endDate,
    );
    if (dto.staffId !== undefined && dto.staffId !== reference.staffId)
      await this.assertStaffExists(dto.staffId);

    // The loaded relation would override staffId on save
    delete reference.staff;
    Object.assign(reference, dto, { updatedBy: this.actor(user) });
    await this.referenceRepo.save(reference);
    return this.findOne(id);
  }

  // ================= DELETE =================
  async remove(id: number) {
    const reference = await this.findOne(id);
    await this.referenceRepo.remove(reference);
    return { message: `Reference ${id} deleted successfully` };
  }

  // ================= HELPERS =================
  private async assertStaffExists(staffId: number) {
    const exists = await this.referenceRepo.manager
      .getRepository(Staff)
      .exists({ where: { id: staffId } });
    if (!exists)
      throw new NotFoundException(`Staff with ID ${staffId} not found`);
  }

  private actor(user?: User) {
    return user?.username ?? user?.id?.toString() ?? 'system';
  }
}

/** Both dates are optional; when both are set the end can't be before the start. */
export function assertReferenceDates(
  start?: string | null,
  end?: string | null,
  label = '',
) {
  if (start && end && end < start)
    throw new BadRequestException(
      `${label}endDate (${end}) cannot be before startDate (${start})`,
    );
}
