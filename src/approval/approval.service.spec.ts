import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from 'src/auth/entities/user.entity';
import { ApprovalStatus, StatusType } from 'src/common/enum/enums.enum';
import { Dictionary } from 'src/dictionary/entities/dictionary.entity';
import { ApprovalService } from './approval.service';
import { Approval } from './entities/approval.entity';

describe('ApprovalService', () => {
  let service: ApprovalService;
  const admin = { id: 1, username: 'ama' } as User;
  const manager = { update: jest.fn() };
  const repo = {
    findOne: jest.fn(),
    manager: {
      transaction: jest.fn((work: (m: typeof manager) => unknown) =>
        work(manager),
      ),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    manager.update.mockResolvedValue({ affected: 1 });
    repo.findOne.mockResolvedValue({ id: 3, dictionaryId: 7 });
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ApprovalService,
        { provide: getRepositoryToken(Approval), useValue: repo },
      ],
    }).compile();

    service = module.get<ApprovalService>(ApprovalService);
  });

  it.each([
    [ApprovalStatus.APPROVED, StatusType.Active],
    [ApprovalStatus.REJECTED, StatusType.Inactive],
  ] as const)('%s makes the word %s', async (status, wordStatus) => {
    await service.review(3, { status }, admin);
    expect(manager.update).toHaveBeenLastCalledWith(
      Dictionary,
      { id: 7 },
      { status: wordStatus, updatedBy: 'ama' },
    );
  });

  it('refuses a second review and leaves the word alone', async () => {
    manager.update.mockResolvedValue({ affected: 0 });
    await expect(
      service.review(3, { status: ApprovalStatus.APPROVED }, admin),
    ).rejects.toThrow(ConflictException);
    expect(manager.update).toHaveBeenCalledTimes(1);
  });

  it('throws when the approval does not exist', async () => {
    repo.findOne.mockResolvedValue(null);
    await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
  });
});
