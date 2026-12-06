import { StatusType } from 'src/common/enum/enums.enum';
import { Staff } from 'src/staff/entities/staff.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class Language {
  @PrimaryGeneratedColumn({ name: 'Language_Id', type: 'int' })
  id?: number;

  @Column({ name: 'Name', type: 'varchar', length: 100, unique: true })
  name?: string;

  @Column({ name: 'Description', type: 'text', nullable: true })
  description?: string;

  @ManyToMany(() => Staff, (staff) => staff.languages, {
    onDelete: 'CASCADE',
  })
  staff?: Staff[];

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
