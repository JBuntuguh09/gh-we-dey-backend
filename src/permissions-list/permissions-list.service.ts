import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PermissionsList } from './entities/permissions-list.entity';
import {
  CreatePermissionsListDto,
  PermissionItemDto,
  PermissionsListQueryDto,
} from './dto/create-permissions-list.dto';
import { UpdatePermissionsListDto } from './dto/update-permissions-list.dto';

@Injectable()
export class PermissionsListService {
  constructor(
    @InjectRepository(PermissionsList)
    private readonly repo: Repository<PermissionsList>,
  ) {}

  async create(dto: CreatePermissionsListDto, user: string) {
    const entity = this.repo.create({
      ...dto,
      createdBy: user,
    });

    return this.repo.save(entity);
  }

  async findAll(query: PermissionsListQueryDto) {
    const { status, componentType, componentName } = query;

    return this.repo.find({
      where: { status, componentType, componentName },
      order: { createdDatetime: 'DESC' },
    });
  }

  async findOne(id: number) {
    const record = await this.repo.findOneBy({ id });

    if (!record) throw new NotFoundException('Permission not found');
    return record;
  }

  async update(id: number, dto: UpdatePermissionsListDto, user: string) {
    const record = await this.findOne(id);

    Object.assign(record, dto, { updatedBy: user });
    return this.repo.save(record);
  }

  async remove(id: number, user: string) {
    const record = await this.findOne(id);
    record.status = 'Deleted';
    record.updatedBy = user;
    return this.repo.save(record);
  }

  async bulkUpload(permissions: PermissionItemDto[]) {
    const entities = permissions.map((item) =>
      this.repo.create({
        name: item.name,
        description: item.description,
        componentName: item.componentName,
        componentType: item.componentType,
        componentPath: item.componentPath,
        crudType: item.crudType?.toUpperCase() || '',
        status: item.status,
      }),
    );

    // Upsert: the same name + path + CRUD type is updated, not duplicated
    await this.repo.upsert(entities, {
      conflictPaths: ['name', 'componentPath', 'crudType'],
    });

    return {
      message: 'Permissions uploaded successfully',
      total: permissions.length,
    };
  }
}
