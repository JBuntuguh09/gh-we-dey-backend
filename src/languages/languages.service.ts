import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';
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

    return this.languageRepo.save(
      this.languageRepo.create({
        ...dto,
        status: dto.status ?? StatusType.Active,
        createdBy: dto.createdBy ?? this.actor(user),
      }),
    );
  }

  // ================= FIND ALL =================
  async findAll(filter: FilterLanguageDto) {
    const { search, status, page, limit } = filter;

    const query = this.languageRepo.createQueryBuilder('language');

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
    const language = await this.languageRepo.findOneBy({ id });
    if (!language)
      throw new NotFoundException(`Language with ID ${id} not found`);
    return language;
  }

  // ================= UPDATE =================
  async update(id: number, dto: UpdateLanguageDto, user?: User) {
    const language = await this.findOne(id);
    if (dto.name !== undefined) await this.assertNameFree(dto.name, id);

    Object.assign(language, dto, { updatedBy: this.actor(user) });
    return this.languageRepo.save(language);
  }

  // ================= DELETE =================
  async remove(id: number) {
    const language = await this.findOne(id);
    await this.languageRepo.remove(language);
    return { message: `Language ${id} deleted successfully` };
  }

  // ================= HELPERS =================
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
