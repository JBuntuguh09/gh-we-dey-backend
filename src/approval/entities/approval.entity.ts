import { User } from 'src/auth/entities/user.entity';
import { ApprovalStatus } from 'src/common/enum/enums.enum';
import { Dictionary } from 'src/dictionary/entities/dictionary.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

/** A dictionary word waiting for, or already given, an admin's decision. */
@Entity()
@Index(['status'])
export class Approval {
  @PrimaryGeneratedColumn({ name: 'Approval_Id', type: 'int' })
  id?: number;

  @ManyToOne(() => Dictionary, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'Dictionary_Id' })
  dictionary?: Dictionary;

  @Column({ name: 'Dictionary_Id', type: 'int' })
  dictionaryId?: number;

  @Column({
    name: 'Status',
    type: 'varchar',
    length: 45,
    default: ApprovalStatus.PENDING,
  })
  status?: ApprovalStatus;

  /** Empty when the word was posted with the static API token */
  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'Requested_By_Id' })
  requestedBy?: User;

  @Column({ name: 'Requested_By_Id', type: 'int', nullable: true })
  requestedById?: number;

  // ---------- Decision ----------
  @Column({ name: 'Comment', type: 'text', nullable: true })
  comment?: string;

  @Column({ name: 'Reviewed_By', type: 'varchar', length: 50, nullable: true })
  reviewedBy?: string;

  @Column({ name: 'Reviewed_At', type: 'timestamp', nullable: true })
  reviewedAt?: Date;

  // ---------- Audit ----------
  @CreateDateColumn({ name: 'CreatedDatetime', type: 'timestamp' })
  createdDatetime?: Date;

  @UpdateDateColumn({ name: 'UpdatedDatetime', type: 'timestamp' })
  updatedDatetime?: Date;
}
