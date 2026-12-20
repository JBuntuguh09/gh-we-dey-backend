import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Approval } from 'src/approval/entities/approval.entity';
import {
  ApprovalStatus,
  PartOfSpeechEnum,
  StatusType,
} from 'src/common/enum/enums.enum';
import { User } from 'src/auth/entities/user.entity';
import { LanguagesService } from 'src/languages/languages.service';
import { DictionaryService } from './dictionary.service';
import { UpdateDictionaryDto } from './dto/update-dictionary.dto';
import { Dictionary } from './entities/dictionary.entity';

describe('DictionaryService', () => {
  let service: DictionaryService;
  const admin = { id: 1, username: 'ama', role: { name: 'Admin' } } as User;
  const user = { id: 2, username: 'kofi', role: { name: 'Driver' } } as User;
  const dto = { word: 'papa', definition: 'A male parent', languageId: 1 };

  const query = {
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    getExists: jest.fn(),
  };
  const manager = {
    save: jest.fn((_entity: unknown, row: object) =>
      Promise.resolve({ id: 7, ...row }),
    ),
    findOne: jest.fn(),
    remove: jest.fn(),
  };
  const repo = {
    manager: {
      transaction: jest.fn((work: (m: typeof manager) => unknown) =>
        work(manager),
      ),
    },
    create: jest.fn((entry: Dictionary) => entry),
    findOne: jest.fn(),
    createQueryBuilder: jest.fn(() => query),
  };
  const languages = {
    findOne: jest.fn((id: number) => Promise.resolve({ id })),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    query.getExists.mockResolvedValue(false);
    manager.findOne.mockResolvedValue(null);
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DictionaryService,
        { provide: getRepositoryToken(Dictionary), useValue: repo },
        { provide: LanguagesService, useValue: languages },
      ],
    }).compile();

    service = module.get<DictionaryService>(DictionaryService);
  });

  it('publishes an admin word without an approval', async () => {
    expect(await service.create(dto, admin)).toMatchObject({
      ...dto,
      language: { id: 1 },
      partOfSpeech: PartOfSpeechEnum.OTHER,
      status: StatusType.Active,
      createdBy: 'ama',
    });
    expect(manager.save).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['another role', user, 2],
    ['no user (static token)', undefined, undefined],
  ])('keeps a word from %s pending', async (_name, actor, requestedById) => {
    const entry = await service.create(
      { ...dto, status: StatusType.Active },
      actor,
    );
    expect(entry.status).toBe(StatusType.Pending);
    expect(manager.save).toHaveBeenLastCalledWith(Approval, {
      dictionaryId: 7,
      requestedById,
      status: ApprovalStatus.PENDING,
    });
  });

  it("stops a non-admin changing a word's status", async () => {
    repo.findOne.mockResolvedValue({ ...dto, id: 5, status: 'Pending' });
    await expect(
      service.update(5, { status: StatusType.Active }, user),
    ).rejects.toThrow(ForbiddenException);
    expect(manager.save).not.toHaveBeenCalled();
  });

  it('rejects an exact duplicate', async () => {
    query.getExists.mockResolvedValue(true);
    await expect(service.create(dto, user)).rejects.toThrow(ConflictException);
    expect(manager.save).not.toHaveBeenCalled();
  });

  it('updates the language and keeps required fields when sent null', async () => {
    repo.findOne.mockResolvedValue({
      ...dto,
      id: 5,
      language: { id: 1 },
      example: 'old',
      status: StatusType.Pending,
    });
    manager.findOne.mockResolvedValue({ id: 3 });
    const changes = { word: null, example: null, languageId: 2 };

    expect(
      await service.update(5, changes as unknown as UpdateDictionaryDto, user),
    ).toMatchObject({
      word: 'papa',
      example: null,
      languageId: 2,
      language: { id: 2 },
      updatedBy: 'kofi',
    });
  });

  it.each([
    ['an approved word', user, StatusType.Active, true],
    ["someone else's pending word", user, StatusType.Pending, false],
    ['any word with the static token', undefined, StatusType.Pending, true],
  ])(
    'stops a non-admin changing %s',
    async (_name, actor, status, approvalFound) => {
      repo.findOne.mockResolvedValue({ ...dto, id: 5, status });
      manager.findOne.mockResolvedValue(approvalFound ? { id: 3 } : null);

      await expect(service.update(5, { example: 'x' }, actor)).rejects.toThrow(
        ForbiddenException,
      );
      await expect(service.remove(5, actor)).rejects.toThrow(
        ForbiddenException,
      );
      expect(manager.save).not.toHaveBeenCalled();
      expect(manager.remove).not.toHaveBeenCalled();
    },
  );

  it('lets the author delete their own pending word', async () => {
    repo.findOne.mockResolvedValue({ id: 5, status: StatusType.Pending });
    manager.findOne.mockResolvedValue({ id: 3 });
    await service.remove(5, user);
    expect(manager.remove).toHaveBeenCalledTimes(1);
    expect(manager.findOne).toHaveBeenCalledWith(
      Approval,
      expect.objectContaining({
        where: {
          dictionaryId: 5,
          requestedById: user.id,
          status: ApprovalStatus.PENDING,
        },
      }),
    );
  });

  it('lets an admin change and delete an approved word', async () => {
    repo.findOne.mockResolvedValue({
      ...dto,
      id: 5,
      status: StatusType.Active,
    });
    await service.update(5, { status: StatusType.Inactive }, admin);
    await service.remove(5, admin);
    expect(manager.save).toHaveBeenCalledTimes(1);
    expect(manager.remove).toHaveBeenCalledTimes(1);
  });

  it('throws when the entry does not exist', async () => {
    repo.findOne.mockResolvedValue(null);
    await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
  });
});
