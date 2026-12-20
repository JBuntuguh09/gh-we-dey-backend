import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Person } from './entities/person.entity';
import {
  CreatePersonDto,
  FindPersonDto,
  InsertBulkDTO,
  UpdatePersonDto,
} from './dto/create-person.dto';
import { User } from 'src/auth/entities/user.entity';
import * as XLSX from 'xlsx';
import { StatusType } from 'src/common/enum/enums.enum';

@Injectable()
export class PersonService {
  constructor(
    @InjectRepository(Person)
    private readonly personRepository: Repository<Person>,
  ) {}

  async create(createPersonDto: CreatePersonDto): Promise<Person> {
    const existingPerson = await this.personRepository.findOne({
      where: {
        email: createPersonDto?.email,
        phoneNumber: createPersonDto?.phoneNumber,
      },
    });

    if (existingPerson) {
      throw new NotFoundException(
        'A person with this email or phone number already exists',
      );
    }
    const person = this.personRepository.create({
      ...createPersonDto,
      image: createPersonDto.imageId
        ? { id: createPersonDto.imageId }
        : undefined,
    });
    return this.personRepository.save(person);
  }

  async findAll(query: FindPersonDto): Promise<any> {
    const { name, search, phone, email, page, limit } = query;

    const qb = this.personRepository
      .createQueryBuilder('person')
      .leftJoinAndSelect('person.user', 'user')
      .leftJoinAndSelect('person.image', 'image')
      .orderBy('person.createdDatetime', 'DESC');

    // ---- filters ----

    if (name) {
      qb.andWhere('person.name ILIKE :name', { name: `%${name}%` });
    }

    // combined search (name, phone numbers, email)
    if (search) {
      qb.andWhere(
        `(person.name ILIKE :search
        OR person.phoneNumber ILIKE :search
        OR person.phoneNumber2 ILIKE :search
        OR person.email ILIKE :search)`,
        { search: `%${search}%` },
      );
    }

    if (phone) {
      qb.andWhere(
        `(person.phoneNumber LIKE :phone OR person.phoneNumber2 LIKE :phone)`,
        { phone: `%${phone}%` },
      );
    }

    if (email) {
      qb.andWhere('LOWER(person.email) LIKE LOWER(:email)', {
        email: `%${email}%`,
      });
    }

    // ---- pagination (ONLY if passed) ----
    if (page && limit) {
      qb.skip((page - 1) * limit).take(limit);
    }

    const [data, total] = await qb.getManyAndCount();

    return {
      data,
      total,
      page: page ?? null,
      limit: limit ?? null,
      totalPages: page && limit ? Math.ceil(total / limit) : null,
    };
  }

  async findOne(id: number): Promise<Person> {
    const person = await this.personRepository.findOne({
      where: { id },
      relations: ['user', 'image'],
    });
    if (!person) {
      throw new NotFoundException(`Person with ID ${id} not found`);
    }
    return person;
  }

  async update(id: number, updatePersonDto: UpdatePersonDto): Promise<Person> {
    const person = await this.findOne(id);
    Object.assign(person, updatePersonDto);
    return this.personRepository.save(person);
  }

  async remove(id: number): Promise<void> {
    const person = await this.findOne(id);
    await this.personRepository.remove(person);
  }

  async processExcel(file: Express.Multer.File, user: User) {
    if (!file) {
      throw new BadRequestException('Excel file is required');
    }

    const workbook = XLSX.read(file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];

    const rawRows = XLSX.utils.sheet_to_json<any>(sheet, {
      defval: '',
    });

    if (!rawRows.length) {
      throw new BadRequestException('Excel file is empty');
    }

    const rows: InsertBulkDTO[] = rawRows.map((row, index) => ({
      FIRSTNAME: row['FIRSTNAME'],
      RANK: row['RANK'],
      GENDER: row['GENDER'],
      LASTNAME: row['LASTNAME'],
      CONTACT: row['CONTACT'],
      CONTACT_2: row['CONTACT_2'],
    }));

    // 🔍 Basic validation
    const invalid = rows.find((r) => !r.NAME || !r.CONTACT || !r.GENDER);

    return this.bulkUpload(rows, user);
  }

  async bulkUpload(rows: InsertBulkDTO[], user: User) {
    const currentYear = new Date().getFullYear();
    const prefix = 'PH';

    try {
      return this.personRepository.manager.transaction(async (manager) => {
        // -------- UNIQUE EXTRACTION --------

        // Get last number safely (numeric, not string sort)
        const result = await manager.query(
          `
      SELECT COALESCE(
        MAX(CAST(SPLIT_PART("PersonCode", '-', 3) AS INTEGER)),
        0
      ) as last
      FROM person
      WHERE "PersonCode" LIKE $1
      `,
          [`${prefix}-${currentYear}-%`],
        );

        let lastNumber = parseInt(result[0].last, 10) || 0;

        const permits: Partial<Person>[] = [];

        for (const row of rows) {
          lastNumber++;
          const padded = String(lastNumber).padStart(4, '0');
          const code = `${prefix}-${currentYear}-${padded}`;

          permits.push({
            code,
            name: row.NAME,
            phoneNumber: row.CONTACT,
            phoneNumber2: row.CONTACT_2,
            gender: row.GENDER,
            status: StatusType.Active,
            createdBy: user?.username ?? 'Admin',
          });
        }

        return manager
          .createQueryBuilder()
          .insert()
          .into(Person)
          .values(permits)
          .orIgnore() // 🔥 skips duplicates
          .execute();
      });
    } catch (error) {
      console.log(error);
    }
  }
}
