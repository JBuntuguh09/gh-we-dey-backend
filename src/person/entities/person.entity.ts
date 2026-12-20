import { User } from 'src/auth/entities/user.entity';
import { StatusType } from 'src/common/enum/enums.enum';
import { Images } from 'src/images/entities/image.entity';

import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class Person {
  @PrimaryGeneratedColumn({ name: 'Person_Id', type: 'int' })
  id?: number;

  @Column({
    name: 'PersonCode',
    type: 'varchar',
    length: 50,
    nullable: true,
    default: null,
  })
  code?: string;

  @Column({ name: 'Name', type: 'varchar', length: 100, nullable: true })
  name?: string;

  @Column({
    name: 'Email',
    type: 'varchar',
    length: 150,
    unique: true,
    nullable: true,
  })
  email?: string;

  @Column({
    name: 'PhoneNumber',
    type: 'varchar',
    length: 15,
    unique: true,
    nullable: true,
  })
  phoneNumber?: string;

  @Column({
    name: 'PhoneNumber2',
    type: 'varchar',
    length: 15,
    unique: false,
    nullable: true,
  })
  phoneNumber2?: string;



  @Column({ name: 'City', type: 'varchar', length: 100, nullable: true })
  city?: string;

  @Column({ name: 'Region', type: 'varchar', length: 100, nullable: true })
  region?: string;

  @Column({ name: 'Country', type: 'varchar', length: 100, nullable: true })
  country?: string;


  @Column({ name: 'Gender', type: 'varchar', length: 15, nullable: true })
  gender?: string;

  @Column({
    name: 'Date_Of_Birth',
    type: 'timestamp',
    default: null,
    nullable: true,
  })
  dateOfBirth?: Date;



  @OneToOne(() => User, (user) => user.person, {
    nullable: true,
    cascade: true,
  })
  user?: User;

  @ManyToOne(() => Images, (images) => images.person, { nullable: true })
  @JoinColumn({ name: 'Image_Id' })
  image?: Images;

  @Column({ name: 'Status', enum: StatusType, default: StatusType.Active })
  status?: StatusType;

  @Column({ name: 'CreatedBy', type: 'varchar', length: 45, default: null })
  createdBy?: string;

  @Column({ name: 'UpdatedBy', type: 'varchar', length: 45, default: null })
  updatedBy?: string;

  @CreateDateColumn({ name: 'CreatedDatetime', type: 'timestamp' })
  createdDatetime?: Date;

  @UpdateDateColumn({ name: 'UpdatedDatetime', type: 'timestamp' })
  updatedDatetime?: Date;
}
