import { StatusType } from 'src/common/enum/enums.enum';
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
@Index(['type'])
export class Reference {
  @PrimaryGeneratedColumn({ name: 'Reference_Id', type: 'int' })
  id?: number;

  @Column({ name: 'Name', type: 'varchar', length: 200 })
  name?: string;

  @Column({ name: 'Description', type: 'text', nullable: true })
  description?: string;

  @Column({ name: 'Type', type: 'varchar', length: 100, nullable: true })
  type?: string;

  @Column({ name: 'Role_Name', type: 'varchar', length: 150, nullable: true })
  roleName?: string;

  /** YYYY-MM-DD */
  @Column({ name: 'Start_Date', type: 'date', nullable: true })
  startDate?: string | null;

  /** YYYY-MM-DD; open-ended when empty */
  @Column({ name: 'End_Date', type: 'date', nullable: true })
  endDate?: string | null;

  // ---------- Audit ----------
  @Column({
    name: 'Status',
    type: 'varchar',
    length: 45,
    default: StatusType.Active,
  })
  status?: string;

  @Column({ name: 'CreatedBy', type: 'varchar', length: 45, default: null })
  createdBy?: string;

  @Column({ name: 'UpdatedBy', type: 'varchar', length: 45, default: null })
  updatedBy?: string;

  @CreateDateColumn({ name: 'CreatedDatetime', type: 'timestamp' })
  createdDatetime?: Date;

  @UpdateDateColumn({ name: 'UpdatedDatetime', type: 'timestamp' })
  updatedDatetime?: Date;
}
