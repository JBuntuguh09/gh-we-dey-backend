import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, EntityManager, Repository } from 'typeorm';
import { Approval } from 'src/approval/entities/approval.entity';
import { User } from 'src/auth/entities/user.entity';
import { isAdmin } from 'src/common/decorators/roles.decorators';
import {
  ApprovalStatus,
  PartOfSpeechEnum,
  StatusType,
} from 'src/common/enum/enums.enum';
import { LanguagesService } from 'src/languages/languages.service';
import {
  CreateDictionaryDto,
  FilterDictionaryDto,
} from './dto/create-dictionary.dto';
import { UpdateDictionaryDto } from './dto/update-dictionary.dto';
import { Dictionary } from './entities/dictionary.entity';

@Injectable()
export class DictionaryService {
  constructor(
    @InjectRepository(Dictionary)
    private readonly dictionaryRepo: Repository<Dictionary>,
    private readonly languagesService: LanguagesService,
  ) {}

  // ================= CREATE =================
  /** Words from non-admins stay Pending until an admin approves them. */
  async create(dto: CreateDictionaryDto, user?: User) {
    const language = await this.languagesService.findOne(dto.languageId);
    const needsApproval = !isAdmin(user);

    const entry = this.dictionaryRepo.create({
      ...dto,
      language,
      partOfSpeech: dto.partOfSpeech ?? PartOfSpeechEnum.OTHER,
      status: needsApproval
        ? StatusType.Pending
        : (dto.status ?? StatusType.Active),
      createdBy: this.actor(user),
    });
    await this.assertNotDuplicate(entry);

    return this.dictionaryRepo.manager.transaction(async (manager) => {
      const saved = await manager.save(Dictionary, entry);
      if (needsApproval)
        await manager.save(Approval, {
          dictionaryId: saved.id,
          requestedById: user?.id,
          status: ApprovalStatus.PENDING,
        });
      return saved;
    });
  }

  // ================= FIND ALL =================
  async findAll(filter: FilterDictionaryDto) {
    const { search, languageId, partOfSpeech } = filter;
    const status = filter.status ?? StatusType.Active;
    const page = filter.page ?? 1;
    const limit = filter.limit ?? 20;

    const query = this.dictionaryRepo
      .createQueryBuilder('entry')
      .leftJoinAndSelect('entry.language', 'language');

    if (search) {
      query.andWhere(
        new Brackets((qb) => {
          qb.where('entry.word ILIKE :search')
            .orWhere('entry.translation ILIKE :search')
            .orWhere('entry.definition ILIKE :search');
        }),
        { search: `%${search}%` },
      );
    }
    if (languageId)
      query.andWhere('entry.languageId = :languageId', { languageId });
    if (partOfSpeech)
      query.andWhere('entry.partOfSpeech = :partOfSpeech', { partOfSpeech });
    if (status !== StatusType.All)
      query.andWhere('entry.status = :status', { status });

    const [data, total] = await query
      .orderBy('entry.word', 'ASC')
      .addOrderBy('entry.id', 'ASC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { data, total, page, limit, lastPage: Math.ceil(total / limit) };
  }

  // ================= FIND ONE =================
  async findOne(id: number) {
    const entry = await this.dictionaryRepo.findOne({
      where: { id },
      relations: { language: true },
    });
    if (!entry)
      throw new NotFoundException(`Dictionary entry with ID ${id} not found`);
    return entry;
  }

  // ================= UPDATE =================
  async update(id: number, dto: UpdateDictionaryDto, user?: User) {
    const entry = await this.findOne(id);

    const previousStatus = entry.status;

    if (!isAdmin(user) && dto.status && String(dto.status) !== entry.status)
      throw new ForbiddenException("Only an admin can change a word's status");

    if (dto.languageId && dto.languageId !== entry.languageId)
      entry.language = await this.languagesService.findOne(dto.languageId);

    // null clears the optional texts but never the required fields
    Object.assign(entry, dto, {
      word: dto.word ?? entry.word,
      definition: dto.definition ?? entry.definition,
      languageId: dto.languageId ?? entry.languageId,
      partOfSpeech: dto.partOfSpeech ?? entry.partOfSpeech,
      status: dto.status ?? entry.status,
      updatedBy: this.actor(user),
    });
    await this.assertNotDuplicate(entry);

    return this.dictionaryRepo.manager.transaction(async (manager) => {
      await this.assertCanModify(manager, id, previousStatus, user);
      return manager.save(Dictionary, entry);
    });
  }

  // ================= DELETE =================
  async remove(id: number, user?: User) {
    const entry = await this.findOne(id);
    await this.dictionaryRepo.manager.transaction(async (manager) => {
      await this.assertCanModify(manager, id, entry.status, user);
      await manager.remove(Dictionary, entry);
    });
    return { message: `Dictionary entry ${id} deleted successfully` };
  }

  // ================= HELPERS =================
  private actor(user?: User) {
    return user?.username ?? user?.id?.toString() ?? 'system';
  }

  /**
   * Non-admins may only change words they posted that still await approval.
   * Locking the approval keeps it from being reviewed during the change.
   */
  private async assertCanModify(
    manager: EntityManager,
    dictionaryId: number,
    status?: string,
    user?: User,
  ) {
    if (isAdmin(user)) return;

    const ownPending =
      user?.id && status === String(StatusType.Pending)
        ? await manager.findOne(Approval, {
            where: {
              dictionaryId,
              requestedById: user.id,
              status: ApprovalStatus.PENDING,
            },
            lock: { mode: 'pessimistic_write' },
          })
        : null;
    if (!ownPending)
      throw new ForbiddenException(
        'You can only change your own words while they are pending',
      );
  }

  /** A word may repeat with another meaning, but not with the same definition. */
  private async assertNotDuplicate(entry: Dictionary) {
    const query = this.dictionaryRepo
      .createQueryBuilder('entry')
      .where('entry.languageId = :languageId', { languageId: entry.languageId })
      .andWhere('LOWER(entry.word) = LOWER(:word)', { word: entry.word })
      .andWhere('entry.partOfSpeech = :partOfSpeech', {
        partOfSpeech: entry.partOfSpeech,
      })
      .andWhere('LOWER(entry.definition) = LOWER(:definition)', {
        definition: entry.definition,
      });
    if (entry.id) query.andWhere('entry.id != :id', { id: entry.id });

    if (await query.getExists())
      throw new ConflictException(
        `"${entry.word}" already exists with this definition`,
      );
  }
}
