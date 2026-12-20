import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';
import { User } from 'src/auth/entities/user.entity';
import { StatusType } from 'src/common/enum/enums.enum';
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

    return this.referenceRepo.save(
      this.referenceRepo.create({
        ...dto,
        status: dto.status ?? StatusType.Active,
        createdBy: dto.createdBy ?? this.actor(user),
      }),
    );
  }

  // ================= FIND ALL =================
  async findAll(filter: FilterReferenceDto) {
    const { search, type, roleName, activeOn, status, page, limit } = filter;

    const query = this.referenceRepo.createQueryBuilder('reference');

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
    const reference = await this.referenceRepo.findOneBy({ id });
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
    Object.assign(reference, dto, { updatedBy: this.actor(user) });
    return this.referenceRepo.save(reference);
  }

  // ================= DELETE =================
  async remove(id: number) {
    const reference = await this.findOne(id);
    await this.referenceRepo.remove(reference);
    return { message: `Reference ${id} deleted successfully` };
  }

  // ================= HELPERS =================
  private actor(user?: User) {
    return user?.username ?? user?.id?.toString() ?? 'system';
  }
}

/** Both dates are optional; when both are set the end can't be before the start. */
function assertReferenceDates(start?: string | null, end?: string | null) {
  if (start && end && end < start)
    throw new BadRequestException(
      `endDate (${end}) cannot be before startDate (${start})`,
    );
}
