import { Module } from '@nestjs/common';
import { PermissionsListService } from './permissions-list.service';
import { PermissionsListController } from './permissions-list.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PermissionsList } from './entities/permissions-list.entity';
import { Permission } from 'src/permissions/entities/permission.entity';

@Module({
  imports: [TypeOrmModule.forFeature([PermissionsList, Permission])],
  controllers: [PermissionsListController],
  providers: [PermissionsListService],
})
export class PermissionsListModule {}
