import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, EntityManager, In, Repository } from 'typeorm';
import { User } from 'src/auth/entities/user.entity';
import { Organization } from 'src/organization/entities/organization.entity';
import { Person } from 'src/person/entities/person.entity';
import { toPersonEntity } from 'src/person/person.mapper';
import { CodeCountersService } from 'src/code-counters/code-counters.service';
import {
  StaffAvailabilityTypeEnum,
  StaffScheduleTypeEnum,
  StatusType,
} from 'src/common/enum/enums.enum';
import {
  CreateStaffDto,
  FilterStaffDto,
  SetStaffMeetingModesDto,
  StaffProfileDto,
} from './dto/create-staff.dto';
import { UpdateStaffDto } from './dto/update-staff.dto';
import { Staff } from './entities/staff.entity';
import { Images } from 'src/images/entities/image.entity';
import { StaffSchedule } from 'src/staff-schedule/entities/staff-schedule.entity';
import { StaffAvailability } from 'src/staff-availability/entities/staff-availability.entity';
import { todayIso } from 'src/common/utils/schedule-time';
import { MeetingMode } from 'src/meeting-mode/entities/meeting-mode.entity';
import { Language } from 'src/languages/entities/language.entity';
import { Reference } from 'src/references/entities/reference.entity';
import { StaffReferenceDto } from 'src/references/dto/create-reference.dto';
import { assertReferenceDates } from 'src/references/references.service';

@Injectable()
export class StaffService {
  constructor(
    @InjectRepository(Staff) private readonly staffRepo: Repository<Staff>,
    @InjectRepository(Person) private readonly personRepo: Repository<Person>,
    @InjectRepository(Images) private readonly imageRepo: Repository<Images>,
    @InjectRepository(StaffSchedule)
    private readonly scheduleRepo: Repository<StaffSchedule>,
    @InjectRepository(StaffAvailability)
    private readonly availabilityRepo: Repository<StaffAvailability>,
    @InjectRepository(MeetingMode)
    private readonly meetingModeRepo: Repository<MeetingMode>,
    @InjectRepository(Language)
    private readonly languageRepo: Repository<Language>,
    private readonly codeCounter: CodeCountersService,
  ) {}

  // ================= CREATE =================
  async create(dto: CreateStaffDto, user?: User) {
    const createdBy = this.actor(dto.createdBy, user);
    const { person, ...profile } = dto;

    // Person is saved through the cascade on the relation
    const { id } = await this.createForPerson(
      profile,
      toPersonEntity(person, { createdBy }),
      createdBy,
    );
    return this.findOne(id as number);
  }

  /**
   * Creates a staff record for a person. `person` may be an existing
   * (saved) person or a new one (saved via cascade). Pass `manager` to run
   * inside a caller's transaction.
   */
  async createForPerson(
    dto: StaffProfileDto,
    person: Person,
    createdBy: string,
    manager?: EntityManager,
  ): Promise<Staff> {
    const repo = manager?.getRepository(Staff) ?? this.staffRepo;
    const {
      organizationIds,
      meetingModeIds,
      languageIds,
      references,
      licenseExpiryDate,
      hireDate,
      terminationDate,
      ...rest
    } = dto;

    this.assertReferenceList(references);
    const meetingModes = await this.resolveMeetingModes(
      meetingModeIds,
      manager,
    );
    const languages = await this.resolveLanguages(languageIds, manager);

    const existingPerson = await this.personRepo.findOne({
      where: [{ email: person.email }, { phoneNumber: person.phoneNumber }],
    });

    if (existingPerson) {
      throw new BadRequestException('This email already exist');
    }
    const existingImage = await this.imageRepo.findOne({
      where: { id: person.image?.id },
    });

    if (!existingImage) {
      person.image = undefined;
    }

    return repo.save(
      repo.create({
        ...rest,
        code:
          dto.code ?? (await this.codeCounter.generate('STF', 6, dto.branchId)),
        licenseExpiryDate: this.toDate(licenseExpiryDate),
        hireDate: this.toDate(hireDate),
        terminationDate: this.toDate(terminationDate),
        status: dto.status ?? StatusType.Active,
        createdBy,
        person,
        organizations: this.toOrganizations(organizationIds),
        meetingModes,
        languages,
        // Inserted through the relation's cascade
        references: references?.map(
          (r): Reference => ({
            ...this.referenceFields(r),
            status: StatusType.Active,
            createdBy,
          }),
        ),
      }),
    );
  }

  // ================= FIND ALL =================
  async findAll(filter: FilterStaffDto) {
    const {
      search,
      staffType,
      employmentType,
      department,
      status,
      organizationId,
      branchId,
      meetingModeIds,
      languageIds,
      specialization,
      page,
      limit,
    } = filter;

    const query = this.staffRepo
      .createQueryBuilder('staff')
      .leftJoinAndSelect('staff.person', 'person')
      .leftJoinAndSelect('staff.organizations', 'organizations')
      .leftJoinAndSelect('staff.meetingModes', 'meetingModes')
      .leftJoinAndSelect('staff.languages', 'languages')
      .leftJoinAndSelect('staff.references', 'references')
      .leftJoinAndSelect('staff.schedules', 'schedules')
      .leftJoinAndSelect('staff.availabilities', 'availabilities');

    if (search) {
      query.andWhere(
        new Brackets((qb) => {
          qb.where('staff.code ILIKE :search')
            .orWhere('staff.jobTitle ILIKE :search')
            .orWhere('staff.department ILIKE :search')
            .orWhere('person.firstName ILIKE :search')
            .orWhere('person.lastName ILIKE :search')
            .orWhere('person.email ILIKE :search')
            .orWhere('person.phoneNumber ILIKE :search');
        }),
        { search: `%${search}%` },
      );
    }
    if (staffType)
      query.andWhere('staff.staffType = :staffType', { staffType });
    if (employmentType)
      query.andWhere('staff.employmentType = :employmentType', {
        employmentType,
      });
    if (department)
      query.andWhere('staff.department = :department', { department });
    if (status && status !== StatusType.All)
      query.andWhere('staff.status = :status', { status });

    // Branch filter takes precedence over organization filter
    if (branchId) {
      query.andWhere('staff.branchId = :branchId', { branchId });
    } else if (organizationId) {
      // Separate alias so the filter doesn't hide the staff's other orgs
      query.innerJoin(
        'staff.organizations',
        'filterOrg',
        'filterOrg.id = :organizationId',
        { organizationId },
      );
    }

    if (meetingModeIds?.length) {
      // Offers any of them; EXISTS keeps one row per staff and leaves their
      // other modes in the result
      query.andWhere(
        `EXISTS (SELECT 1 FROM "Staff_Meeting_Mode" smm WHERE smm."Staff_Id" = staff.id AND smm."Meeting_Mode_Id" IN (:...meetingModeIds))`,
        { meetingModeIds },
      );
    }

    if (languageIds?.length) {
      // Speaks any of them; EXISTS keeps one row per staff and leaves their
      // other languages in the result
      query.andWhere(
        `EXISTS (SELECT 1 FROM "Staff_Language" sl WHERE sl."Staff_Id" = staff.id AND sl."Language_Id" IN (:...languageIds))`,
        { languageIds },
      );
    }
    if (specialization) {
      query.andWhere('staff.specialization = :specialization', {
        specialization,
      });
    }

    query.orderBy('staff.id', 'DESC');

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
    const staff = await this.staffRepo.findOne({
      where: { id },
      relations: [
        'person',
        'organizations',
        'meetingModes',
        'languages',
        'references',
        'schedules',
        'availabilities',
      ],
    });
    if (!staff) throw new NotFoundException(`Staff with ID ${id} not found`);
    return staff;
  }

  // ================= SCHEDULE =================
  /**
   * Active shifts, time off and consultation hours that are current or
   * upcoming (anything that ended before today is left out).
   */
  async findSchedule(id: number) {
    const staff = await this.findOne(id);
    const today = todayIso();

    const schedules = await this.scheduleRepo
      .createQueryBuilder('schedule')
      .leftJoinAndSelect('schedule.branch', 'branch')
      .where('schedule.staffId = :id', { id })
      .andWhere('schedule.status = :active', { active: StatusType.Active })
      .andWhere(
        new Brackets((qb) => {
          // Recurring: still in effect
          qb.where(
            'schedule.scheduleType = :recurring AND (schedule.effectiveTo IS NULL OR schedule.effectiveTo >= :today)',
          )
            // One-off / time off: ends today or later
            .orWhere('COALESCE(schedule.endDate, schedule.date) >= :today');
        }),
        { today, recurring: StaffScheduleTypeEnum.RECURRING },
      )
      .orderBy('schedule.dayOfWeek', 'ASC', 'NULLS LAST')
      .addOrderBy('schedule.date', 'ASC', 'NULLS FIRST')
      .addOrderBy('schedule.startTime', 'ASC')
      .getMany();

    const availabilities = await this.availabilityRepo
      .createQueryBuilder('availability')
      .leftJoinAndSelect('availability.branch', 'branch')
      .where('availability.staffId = :id', { id })
      .andWhere('availability.status = :active', { active: StatusType.Active })
      .andWhere(
        new Brackets((qb) => {
          qb.where(
            'availability.availabilityType = :recurring AND (availability.effectiveTo IS NULL OR availability.effectiveTo >= :today)',
          ).orWhere('availability.date >= :today');
        }),
        { today, recurring: StaffAvailabilityTypeEnum.RECURRING },
      )
      .orderBy('availability.dayOfWeek', 'ASC', 'NULLS LAST')
      .addOrderBy('availability.date', 'ASC', 'NULLS FIRST')
      .addOrderBy('availability.startTime', 'ASC')
      .getMany();

    return {
      staff,
      shifts: schedules.filter(
        (s) => s.scheduleType !== StaffScheduleTypeEnum.TIME_OFF,
      ),
      timeOff: schedules.filter(
        (s) => s.scheduleType === StaffScheduleTypeEnum.TIME_OFF,
      ),
      availability: availabilities,
    };
  }

  // ================= UPDATE =================
  async update(id: number, dto: UpdateStaffDto, user?: User) {
    const staff = await this.findOne(id);
    const updatedBy = user?.username ?? user?.id?.toString() ?? 'system';
    const {
      person,
      organizationIds,
      meetingModeIds,
      languageIds,
      references,
      licenseExpiryDate,
      hireDate,
      terminationDate,
      ...rest
    } = dto;
    delete rest.createdBy;
    this.assertReferenceList(references);

    Object.assign(staff, rest, { updatedBy });
    if (licenseExpiryDate !== undefined)
      staff.licenseExpiryDate = this.toDate(licenseExpiryDate);
    if (hireDate !== undefined) staff.hireDate = this.toDate(hireDate);
    if (terminationDate !== undefined)
      staff.terminationDate = this.toDate(terminationDate);

    // Replaces the full set of organizations when provided
    if (organizationIds !== undefined)
      staff.organizations = this.toOrganizations(organizationIds);

    // Replaces the full set of meeting modes when provided
    if (meetingModeIds !== undefined)
      staff.meetingModes = await this.resolveMeetingModes(meetingModeIds);

    // Replace the full set of languages when provided
    if (languageIds !== undefined)
      staff.languages = await this.resolveLanguages(languageIds);

    if (person) {
      staff.person = {
        ...staff.person,
        ...toPersonEntity(person, { updatedBy }),
      };
    }

    // References are synced separately; a loaded list would be re-saved here
    delete staff.references;
    await this.staffRepo.manager.transaction(async (manager) => {
      await manager.save(staff);
      if (references !== undefined)
        await this.syncReferences(manager, id, references, updatedBy);
    });
    return this.findOne(id);
  }

  // ================= MEETING MODES =================
  async findMeetingModes(id: number) {
    const staff = await this.findOne(id);
    return this.sortModes(staff.meetingModes ?? []);
  }

  /** Replaces the full set of meeting modes. */
  async setMeetingModes(id: number, dto: SetStaffMeetingModesDto, user?: User) {
    const staff = await this.findOne(id);
    return this.saveMeetingModes(staff, dto.meetingModeIds, user);
  }

  async addMeetingMode(id: number, meetingModeId: number, user?: User) {
    const staff = await this.findOne(id);
    const ids = (staff.meetingModes ?? []).map((m) => m.id as number);
    if (ids.includes(meetingModeId))
      return this.sortModes(staff.meetingModes ?? []);
    return this.saveMeetingModes(staff, [...ids, meetingModeId], user);
  }

  async removeMeetingMode(id: number, meetingModeId: number, user?: User) {
    const staff = await this.findOne(id);
    const ids = (staff.meetingModes ?? []).map((m) => m.id as number);
    if (!ids.includes(meetingModeId)) {
      throw new NotFoundException(
        `Staff ${id} does not offer meeting mode ${meetingModeId}`,
      );
    }
    return this.saveMeetingModes(
      staff,
      ids.filter((modeId) => modeId !== meetingModeId),
      user,
    );
  }

  private async saveMeetingModes(staff: Staff, ids: number[], user?: User) {
    const modes = (await this.resolveMeetingModes(ids)) ?? [];
    staff.meetingModes = modes;
    staff.updatedBy = this.actor(undefined, user);
    await this.staffRepo.save(staff);
    return this.sortModes(modes);
  }

  /** Loads the modes and checks each exists and is active. */
  private async resolveMeetingModes(
    ids: number[] | undefined,
    manager?: EntityManager,
  ): Promise<MeetingMode[] | undefined> {
    if (ids === undefined) return undefined;
    if (!ids.length) return [];

    const repo = manager?.getRepository(MeetingMode) ?? this.meetingModeRepo;
    const modes = await repo.find({ where: { id: In(ids) } });

    console.log('resolveMeetingModes', { ids, modes });
    const missing = ids.filter((id) => !modes.some((m) => m.id === id));
    if (missing.length) {
      const available = await repo.find({
        select: ['id', 'name'],
        order: { id: 'ASC' },
      });
      throw new NotFoundException(
        `Meeting mode(s) not found: ${missing.join(', ')}. Use the meeting mode id, not the code. Available: ${
          available.map((m) => `${m.id} = ${m.name}`).join(', ') || 'none'
        }`,
      );
    }

    const inactive = modes.filter(
      (m) => m.status !== String(StatusType.Active),
    );
    if (inactive.length) {
      throw new BadRequestException(
        `Meeting mode(s) are not active: ${inactive.map((m) => m.name).join(', ')}`,
      );
    }

    return modes;
  }

  // ================= LANGUAGES / REFERENCES =================
  /** Loads the languages and checks each exists and is active. */
  private async resolveLanguages(
    ids: number[] | undefined,
    manager?: EntityManager,
  ): Promise<Language[] | undefined> {
    if (ids === undefined) return undefined;
    if (!ids.length) return [];

    const repo = manager?.getRepository(Language) ?? this.languageRepo;
    const languages = await repo.find({ where: { id: In(ids) } });
    this.assertAllFound('Language', ids, languages);
    this.assertAllActive('Language', languages);
    return languages;
  }

  // ================= REFERENCES =================
  /**
   * Makes the staff's references match `items`: entries with an id update
   * that reference, entries without one are added, the rest are deleted.
   */
  private async syncReferences(
    manager: EntityManager,
    staffId: number,
    items: StaffReferenceDto[],
    actor: string,
  ) {
    const repo = manager.getRepository(Reference);
    const existing = await repo.find({ where: { staffId } });

    const unknown = items
      .filter((i) => i.id !== undefined)
      .filter((i) => !existing.some((e) => e.id === i.id))
      .map((i) => i.id);
    if (unknown.length)
      throw new NotFoundException(
        `Reference(s) ${unknown.join(', ')} do not belong to staff ${staffId}`,
      );

    const keep = new Set(items.map((i) => i.id).filter(Boolean));
    const removed = existing.filter((e) => !keep.has(e.id));
    if (removed.length) await repo.remove(removed);

    for (const item of items) {
      const current = existing.find((e) => e.id === item.id);
      await repo.save(
        current
          ? Object.assign(current, this.referenceFields(item), {
              updatedBy: actor,
            })
          : repo.create({
              ...this.referenceFields(item),
              staffId,
              status: StatusType.Active,
              createdBy: actor,
            }),
      );
    }
  }

  /** Each entry's dates must be in order, and an id may appear only once. */
  private assertReferenceList(items?: StaffReferenceDto[]) {
    if (!items) return;
    const ids = items.map((i) => i.id).filter((id) => id !== undefined);
    if (new Set(ids).size !== ids.length)
      throw new BadRequestException('A reference id appears more than once');
    items.forEach((r, i) =>
      assertReferenceDates(r.startDate, r.endDate, `references[${i}]: `),
    );
  }

  /** The editable fields of a reference entry (drops the id). */
  private referenceFields(item: StaffReferenceDto) {
    return {
      name: item.name,
      description: item.description,
      type: item.type,
      roleName: item.roleName,
      startDate: item.startDate,
      endDate: item.endDate,
    };
  }

  private assertAllFound(
    label: string,
    ids: number[],
    found: { id?: number }[],
  ) {
    const missing = ids.filter((id) => !found.some((f) => f.id === id));
    if (missing.length)
      throw new NotFoundException(
        `${label}(s) not found: ${missing.join(', ')}`,
      );
  }

  private assertAllActive(
    label: string,
    items: { name?: string; status?: string }[],
  ) {
    const inactive = items.filter(
      (i) => i.status !== String(StatusType.Active),
    );
    if (inactive.length)
      throw new BadRequestException(
        `${label}(s) are not active: ${inactive.map((i) => i.name).join(', ')}`,
      );
  }

  private sortModes(modes: MeetingMode[]) {
    return [...modes].sort((a, b) =>
      String(a.name ?? '').localeCompare(String(b.name ?? '')),
    );
  }

  // ================= DELETE =================
  async remove(id: number) {
    const staff = await this.findOne(id);
    await this.staffRepo.remove(staff);
    return { message: `Staff ${id} deleted successfully` };
  }

  // ================= HELPERS =================
  private actor(explicit?: string, user?: User) {
    return explicit ?? user?.username ?? user?.id?.toString() ?? 'system';
  }

  private toOrganizations(ids?: number[]) {
    return ids ? ids.map((id) => ({ id }) as Organization) : undefined;
  }

  private toDate(value?: string | Date | null) {
    return value ? new Date(value) : undefined;
  }
}
