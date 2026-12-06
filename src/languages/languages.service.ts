import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, EntityManager, In, Repository } from 'typeorm';
import { Staff } from 'src/staff/entities/staff.entity';
import { User } from 'src/auth/entities/user.entity';
import { StatusType } from 'src/common/enum/enums.enum';
import {
  CreateLanguageDto,
  FilterLanguageDto,
} from './dto/create-language.dto';
import { UpdateLanguageDto } from './dto/update-language.dto';
import { Language } from './entities/language.entity';

@Injectable()
export class LanguagesService {
  constructor(
    @InjectRepository(Language)
    private readonly languageRepo: Repository<Language>,
  ) {}

  // ================= CREATE =================
  async create(dto: CreateLanguageDto, user?: User) {
    await this.assertNameFree(dto.name);

    const { staffIds, ...fields } = dto;
    await this.assertStaffExist(staffIds);

    const id = await this.languageRepo.manager.transaction(async (manager) => {
      const saved = await manager.save(
        manager.create(Language, {
          ...fields,
          status: fields.status ?? StatusType.Active,
          createdBy: fields.createdBy ?? this.actor(user),
        }),
      );
      await this.setStaff(manager, saved.id as number, staffIds);
      return saved.id as number;
    });
    return this.findOne(id);
  }

  // ================= FIND ALL =================
  async findAll(filter: FilterLanguageDto) {
    const { staffId, search, status, page, limit } = filter;

    const query = this.languageRepo
      .createQueryBuilder('language')
      .loadRelationCountAndMap('language.staffCount', 'language.staff');

    if (staffId)
      query.innerJoin(
        'language.staff',
        'filterStaff',
        'filterStaff.id = :staffId',
        {
          staffId,
        },
      );

    if (search) {
      query.andWhere(
        new Brackets((qb) => {
          qb.where('language.name ILIKE :search').orWhere(
            'language.description ILIKE :search',
          );
        }),
        { search: `%${search}%` },
      );
    }
    if (status && status !== StatusType.All)
      query.andWhere('language.status = :status', { status });

    query.orderBy('language.name', 'ASC');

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
    const language = await this.languageRepo.findOne({
      where: { id },
      relations: ['staff', 'staff.person'],
    });
    if (!language)
      throw new NotFoundException(`Language with ID ${id} not found`);
    return language;
  }

  // ================= UPDATE =================
  async update(id: number, dto: UpdateLanguageDto, user?: User) {
    const language = await this.findOne(id);
    if (dto.name !== undefined) await this.assertNameFree(dto.name, id);

    const { staffIds, ...fields } = dto;
    await this.assertStaffExist(staffIds);

    // Loaded staff would be re-saved through the relation; links go via setStaff
    delete language.staff;
    Object.assign(language, fields, { updatedBy: this.actor(user) });
    await this.languageRepo.manager.transaction(async (manager) => {
      await manager.save(language);
      await this.setStaff(manager, id, staffIds);
    });
    return this.findOne(id);
  }

  // ================= DELETE =================
  async remove(id: number) {
    const language = await this.findOne(id);
    await this.languageRepo.remove(language);
    return { message: `Language ${id} deleted successfully` };
  }

  // ================= HELPERS =================
  /** Replaces the linked staff with `staffIds` (no-op when undefined). */
  private async setStaff(
    manager: EntityManager,
    id: number,
    staffIds?: number[],
  ) {
    if (staffIds === undefined) return;
    const relation = manager
      .createQueryBuilder()
      .relation(Language, 'staff')
      .of(id);
    const current = (await relation.loadMany<Staff>()).map(
      (s) => s.id as number,
    );
    await relation.addAndRemove(
      staffIds.filter((s) => !current.includes(s)),
      current.filter((s) => !staffIds.includes(s)),
    );
  }

  private async assertStaffExist(staffIds?: number[]) {
    if (!staffIds?.length) return;
    const found = await this.languageRepo.manager
      .getRepository(Staff)
      .find({ select: { id: true }, where: { id: In(staffIds) } });
    const missing = staffIds.filter((s) => !found.some((f) => f.id === s));
    if (missing.length)
      throw new NotFoundException(`Staff not found: ${missing.join(', ')}`);
  }

  private actor(user?: User) {
    return user?.username ?? user?.id?.toString() ?? 'system';
  }

  /** Names are unique regardless of case ("twi" clashes with "Twi"). */
  private async assertNameFree(name: string, excludeId?: number) {
    const query = this.languageRepo
      .createQueryBuilder('language')
      .where('LOWER(language.name) = LOWER(:name)', { name });
    if (excludeId) query.andWhere('language.id != :excludeId', { excludeId });

    const existing = await query.getOne();
    if (existing)
      throw new ConflictException(
        `Language "${existing.name}" already exists (ID ${existing.id})`,
      );
  }
}
