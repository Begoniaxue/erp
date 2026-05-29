import prisma from '../common/prisma.js';
import { BusinessException, NotFoundException } from '../common/error.js';
import logger from '../common/logger.js';
import type {
  RoleItem,
  RoleCreateRequest,
  RoleUpdateRequest,
  PageResponse,
  PageRequest,
} from '../../shared/types/index.js';
import { StatusEnum } from '../../shared/enums/index.js';

const transformRole = (role: any): RoleItem => {
  return {
    id: Number(role.id),
    name: role.role_name,
    code: role.role_code,
    description: role.remark || undefined,
    status: role.status,
    dataScope: role.data_scope,
    menuIds: role.role_menus?.map((rm: any) => Number(rm.menu_id)) || [],
    deptIds: [],
    createTime: role.create_time?.toISOString(),
    updateTime: role.update_time?.toISOString(),
  };
};

export const list = async (
  params: PageRequest & {
    roleName?: string;
    roleCode?: string;
    status?: number;
  }
): Promise<PageResponse<RoleItem>> => {
  const {
    pageNum = 1,
    pageSize = 10,
    roleName,
    roleCode,
    status,
    orderByColumn = 'create_time',
    isAsc = 'desc',
  } = params;

  const where: any = {
    deleted: 0,
  };

  if (roleName) {
    where.role_name = {
      contains: roleName,
    };
  }

  if (roleCode) {
    where.role_code = {
      contains: roleCode,
    };
  }

  if (status !== undefined) {
    where.status = status;
  }

  const orderBy: any = {};
  orderBy[orderByColumn] = isAsc === 'asc' ? 'asc' : 'desc';

  const [total, roles] = await Promise.all([
    prisma.sys_role.count({ where }),
    prisma.sys_role.findMany({
      where,
      include: {
        role_menus: true,
      },
      orderBy,
      skip: (pageNum - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return {
    total,
    list: roles.map(transformRole),
    pageNum,
    pageSize,
    pages: Math.ceil(total / pageSize),
  };
};

export const getById = async (id: number): Promise<RoleItem | null> => {
  const role = await prisma.sys_role.findUnique({
    where: {
      id: BigInt(id),
      deleted: 0,
    },
    include: {
      role_menus: true,
    },
  });

  return role ? transformRole(role) : null;
};

export const create = async (data: RoleCreateRequest): Promise<RoleItem> => {
  const existingRole = await prisma.sys_role.findUnique({
    where: {
      role_code: data.code,
      deleted: 0,
    },
  });

  if (existingRole) {
    throw new BusinessException('角色编码已存在');
  }

  const role = await prisma.$transaction(async (tx: any) => {
    const newRole = await tx.sys_role.create({
      data: {
        role_name: data.name,
        role_code: data.code,
        remark: data.description,
        status: data.status ?? StatusEnum.ENABLED,
        data_scope: data.dataScope ?? 1,
      },
      include: {
        role_menus: true,
      },
    });

    if (data.menuIds && data.menuIds.length > 0) {
      const menuIds = data.menuIds.filter((id) => id > 0);
      if (menuIds.length > 0) {
        await tx.sys_role_menu.createMany({
          data: menuIds.map((menuId) => ({
            role_id: newRole.id,
            menu_id: BigInt(menuId),
          })),
        });

        newRole.role_menus = menuIds.map((menuId) => ({
          id: 0,
          role_id: newRole.id,
          menu_id: BigInt(menuId),
        }));
      }
    }

    return newRole;
  });

  return transformRole(role);
};

export const update = async (id: number, data: RoleUpdateRequest): Promise<RoleItem> => {
  const existingRole = await prisma.sys_role.findUnique({
    where: {
      id: BigInt(id),
      deleted: 0,
    },
  });

  if (!existingRole) {
    throw new NotFoundException('角色不存在');
  }

  if (data.code && data.code !== existingRole.role_code) {
    const duplicateRole = await prisma.sys_role.findUnique({
      where: {
        role_code: data.code,
        deleted: 0,
      },
    });

    if (duplicateRole) {
      throw new BusinessException('角色编码已存在');
    }
  }

  const role = await prisma.$transaction(async (tx: any) => {
    const updatedRole = await tx.sys_role.update({
      where: { id: BigInt(id) },
      data: {
        role_name: data.name,
        role_code: data.code,
        remark: data.description,
        status: data.status,
        data_scope: data.dataScope,
      },
      include: {
        role_menus: true,
      },
    });

    if (data.menuIds !== undefined) {
      await tx.sys_role_menu.deleteMany({
        where: { role_id: BigInt(id) },
      });

      const menuIds = data.menuIds.filter((mid) => mid > 0);
      if (menuIds.length > 0) {
        await tx.sys_role_menu.createMany({
          data: menuIds.map((menuId) => ({
            role_id: BigInt(id),
            menu_id: BigInt(menuId),
          })),
        });

        updatedRole.role_menus = menuIds.map((menuId) => ({
          id: 0,
          role_id: BigInt(id),
          menu_id: BigInt(menuId),
        }));
      } else {
        updatedRole.role_menus = [];
      }
    }

    return updatedRole;
  });

  return transformRole(role);
};

export const remove = async (id: number): Promise<void> => {
  const role = await prisma.sys_role.findUnique({
    where: {
      id: BigInt(id),
      deleted: 0,
    },
  });

  if (!role) {
    throw new NotFoundException('角色不存在');
  }

  const userCount = await prisma.sys_user_role.count({
    where: { role_id: BigInt(id) },
  });

  if (userCount > 0) {
    throw new BusinessException('该角色下存在用户，不能删除');
  }

  await prisma.$transaction(async (tx: any) => {
    await tx.sys_role_menu.deleteMany({
      where: { role_id: BigInt(id) },
    });

    await tx.sys_role.update({
      where: { id: BigInt(id) },
      data: {
        deleted: 1,
        update_time: new Date(),
      },
    });
  });
};

export const listAll = async (): Promise<RoleItem[]> => {
  const roles = await prisma.sys_role.findMany({
    where: {
      deleted: 0,
      status: StatusEnum.ENABLED,
    },
    include: {
      role_menus: true,
    },
    orderBy: {
      role_sort: 'asc',
    },
  });

  return roles.map(transformRole);
};

export const getMenuIdsByRoleId = async (roleId: number): Promise<number[]> => {
  const roleMenus = await prisma.sys_role_menu.findMany({
    where: {
      role_id: BigInt(roleId),
    },
    include: {
      menu: {
        where: {
          deleted: 0,
          status: StatusEnum.ENABLED,
        },
      },
    },
  });

  return roleMenus
    .filter((rm: any) => rm.menu)
    .map((rm: any) => Number(rm.menu_id));
};

export default {
  list,
  getById,
  create,
  update,
  remove,
  listAll,
  getMenuIdsByRoleId,
};
