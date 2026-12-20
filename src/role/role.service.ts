import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { Role } from './entities/role.entity';
import { CreateRoleDto, CreateRoleDtoPerm } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { User } from 'src/auth/entities/user.entity';

@Injectable()
export class RoleService {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepo: Repository<Role>,
  ) {}

  async create(dto: CreateRoleDto) {
    await this.ensureNameAvailable(dto.name);

    return this.roleRepo.save({
      name: dto.name,
      description: dto.description,
      status: dto.status,
      createdBy: dto.createdBy,
    });
  }

  // TODO: dto.permissions is accepted but not saved yet
  async createWith(dto: CreateRoleDtoPerm, user: User) {
    await this.ensureNameAvailable(dto.name);

    return this.roleRepo.save({
      name: dto.name,
      description: dto.description,
      createdBy: `${user.username}-${user.id}`,
    });
  }

  async findAll(page?: number, limit?: number, search?: string) {
    const pagination =
      page && limit ? { skip: (page - 1) * limit, take: limit } : {};

    const [data, total] = await this.roleRepo.findAndCount({
      where: search ? { name: ILike(`%${search}%`) } : {},
      order: { id: 'DESC' },
      ...pagination,
    });

    return {
      meta:
        page && limit
          ? { page, limit, total, totalPages: Math.ceil(total / limit) }
          : null, // no pagination → everything is returned
      data,
    };
  }

  findAllWithPermissions() {
    return this.roleRepo.find({ relations: { permission: true } });
  }

  /** Returns the role together with its permissions */
  async findOne(id: number) {
    const role = await this.roleRepo.findOne({
      where: { id },
      relations: { permission: true },
    });
    if (!role) throw new NotFoundException('Role not found');
    return role;
  }

  async update(id: number, dto: UpdateRoleDto) {
    const role = await this.getRoleOrFail(id);

    // Only copy known fields: the body is not whitelisted, so it may carry an id
    role.name = dto.name ?? role.name;
    role.description = dto.description ?? role.description;
    role.status = dto.status ?? role.status;
    role.updatedBy = dto.updatedBy ?? role.updatedBy;

    return this.roleRepo.save(role);
  }

  async remove(id: number) {
    const role = await this.getRoleOrFail(id);
    return this.roleRepo.remove(role);
  }

  private async getRoleOrFail(id: number) {
    const role = await this.roleRepo.findOneBy({ id });
    if (!role) throw new NotFoundException('Role not found');
    return role;
  }

  private async ensureNameAvailable(name?: string) {
    if (await this.roleRepo.existsBy({ name })) {
      throw new BadRequestException(`${name} role already exists`);
    }
  }
}
