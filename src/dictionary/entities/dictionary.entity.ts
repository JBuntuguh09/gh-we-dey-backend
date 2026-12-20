import { PartOfSpeechEnum, StatusType } from 'src/common/enum/enums.enum';
import { Language } from 'src/languages/entities/language.entity';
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

/** One meaning of a word; a word with several meanings has several entries. */
@Entity()
@Index(['languageId', 'word'])
export class Dictionary {
  @PrimaryGeneratedColumn({ name: 'Dictionary_Id', type: 'int' })
  id?: number;

  @Column({ name: 'Word', type: 'varchar', length: 150 })
  word?: string;

  @Column({ name: 'Definition', type: 'text' })
  definition?: string;

  /** Equivalent word or phrase in English */
  @Column({ name: 'Translation', type: 'varchar', length: 255, nullable: true })
  translation?: string | null;

  @Column({
    name: 'Part_Of_Speech',
    type: 'varchar',
    length: 45,
    default: PartOfSpeechEnum.OTHER,
  })
  partOfSpeech?: PartOfSpeechEnum;

  @Column({
    name: 'Pronunciation',
    type: 'varchar',
    length: 150,
    nullable: true,
  })
  pronunciation?: string | null;

  @Column({ name: 'Example', type: 'text', nullable: true })
  example?: string | null;

  // ---------- Language ----------
  @ManyToOne(() => Language, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'Language_Id' })
  language?: Language;

  @Column({ name: 'Language_Id', type: 'int' })
  languageId?: number;

  // ---------- Audit ----------
  @Column({
    name: 'Status',
    type: 'varchar',
    length: 45,
    default: StatusType.Active,
  })
  status?: string;

  @Column({ name: 'CreatedBy', type: 'varchar', length: 50, nullable: true })
  createdBy?: string;

  @Column({ name: 'UpdatedBy', type: 'varchar', length: 50, nullable: true })
  updatedBy?: string;

  @CreateDateColumn({ name: 'CreatedDatetime', type: 'timestamp' })
  createdDatetime?: Date;

  @UpdateDateColumn({ name: 'UpdatedDatetime', type: 'timestamp' })
  updatedDatetime?: Date;
}
