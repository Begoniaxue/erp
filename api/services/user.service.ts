import bcrypt from 'bcryptjs';
import prisma from '../common/prisma.js';
import { BusinessException, NotFoundException } from '../common/error.js';
import logger from '../common/logger.js';
import type {
  UserItem,
  UserCreateRequest,
  UserUpdateRequest,
  PageResponse,
  PageRequest,
} from '../../shared/types/index.js';
import { StatusEnum } from '../../shared/enums/index.js';

const transformUser = (user: any): UserItem => {
  return {
    id: Number(user.id),
    username: user.username,
    nickname: user.nickname || user.username,
    email: user.email || undefined,
    phone: user.phone || undefined,
    gender: user.gender || undefined,
    avatar: user.avatar || undefined,
    status: user.status,
    deptId: user.dept_id ? Number(user.dept_id) : undefined,
    deptName: user.dept?.dept_name || undefined,
    roleIds: user.user_roles?.map((ur: any) => Number(ur.role_id)) || [],
    createTime: user.create_time?.toISOString(),
    updateTime: user.update_time?.toISOString(),
  };
};

export const list = async (
  params: PageRequest & {
    username?: string;
    phone?: string;
    status?: number;
    deptId?: number;
  }
): Promise<PageResponse<UserItem>> => {
  const {
    pageNum = 1,
    pageSize = 10,
    username,
    phone,
    status,
    deptId,
    orderByColumn = 'create_time',
    isAsc = 'desc',
  } = params;

  const where: any = {
    deleted: 0,
  };

  if (username) {
    where.username = {
      contains: username,
    };
  }

  if (phone) {
    where.phone = {
      contains: phone,
    };
  }

  if (status !== undefined) {
    where.status = status;
  }

  if (deptId) {
    where.dept_id = BigInt(deptId);
  }

  const orderBy: any = {};
  orderBy[orderByColumn] = isAsc === 'asc' ? 'asc' : 'desc';

  const [total, users] = await Promise.all([
    prisma.sys_user.count({ where }),
    prisma.sys_user.findMany({
      where,
      include: {
        dept: true,
        user_roles: true,
      },
      orderBy,
      skip: (pageNum - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return {
    total,
    list: users.map(transformUser),
    pageNum,
    pageSize,
    pages: Math.ceil(total / pageSize),
  };
};

export const getById = async (id: number): Promise<UserItem | null> => {
  const user = await prisma.sys_user.findUnique({
    where: {
      id: BigInt(id),
      deleted: 0,
    },
    include: {
      dept: true,
      user_roles: true,
    },
  });

  return user ? transformUser(user) : null;
};

export const create = async (data: UserCreateRequest): Promise<UserItem> => {
  const existingUser = await prisma.sys_user.findUnique({
    where: {
      username: data.username,
      deleted: 0,
    },
  });

  if (existingUser) {
    throw new BusinessException('用户名已存在');
  }

  if (data.password.length < 6) {
    throw new BusinessException('密码长度不能少于6位');
  }

  const hashedPassword = await bcrypt.hash(data.password, 10);

  const user = await prisma.$transaction(async (tx: any) => {
    const newUser = await tx.sys_user.create({
      data: {
        username: data.username,
        password: hashedPassword,
        nickname: data.nickname,
        email: data.email,
        phone: data.phone,
        gender: data.gender,
        dept_id: data.deptId ? BigInt(data.deptId) : null,
        status: data.status ?? StatusEnum.ENABLED,
      },
      include: {
        dept: true,
        user_roles: true,
      },
    });

    if (data.roleIds && data.roleIds.length > 0) {
      const roleIds = data.roleIds.filter((id) => id > 0);
      if (roleIds.length > 0) {
        await tx.sys_user_role.createMany({
          data: roleIds.map((roleId) => ({
            user_id: newUser.id,
            role_id: BigInt(roleId),
          })),
        });

        newUser.user_roles = roleIds.map((roleId) => ({
          id: 0,
          user_id: newUser.id,
          role_id: BigInt(roleId),
        }));
      }
    }

    return newUser;
  });

  return transformUser(user);
};

export const update = async (id: number, data: UserUpdateRequest): Promise<UserItem> => {
  const existingUser = await prisma.sys_user.findUnique({
    where: {
      id: BigInt(id),
      deleted: 0,
    },
  });

  if (!existingUser) {
    throw new NotFoundException('用户不存在');
  }

  const user = await prisma.$transaction(async (tx: any) => {
    const updatedUser = await tx.sys_user.update({
      where: { id: BigInt(id) },
      data: {
        nickname: data.nickname,
        email: data.email,
        phone: data.phone,
        gender: data.gender,
        dept_id: data.deptId !== undefined ? BigInt(data.deptId) : existingUser.dept_id,
        status: data.status,
      },
      include: {
        dept: true,
        user_roles: true,
      },
    });

    if (data.roleIds !== undefined) {
      await tx.sys_user_role.deleteMany({
        where: { user_id: BigInt(id) },
      });

      const roleIds = data.roleIds.filter((rid) => rid > 0);
      if (roleIds.length > 0) {
        await tx.sys_user_role.createMany({
          data: roleIds.map((roleId) => ({
            user_id: BigInt(id),
            role_id: BigInt(roleId),
          })),
        });

        updatedUser.user_roles = roleIds.map((roleId) => ({
          id: 0,
          user_id: BigInt(id),
          role_id: BigInt(roleId),
        }));
      } else {
        updatedUser.user_roles = [];
      }
    }

    return updatedUser;
  });

  return transformUser(user);
};

export const remove = async (id: number): Promise<void> => {
  const user = await prisma.sys_user.findUnique({
    where: {
      id: BigInt(id),
      deleted: 0,
    },
  });

  if (!user) {
    throw new NotFoundException('用户不存在');
  }

  if (user.username === 'admin') {
    throw new BusinessException('不能删除超级管理员');
  }

  await prisma.sys_user.update({
    where: { id: BigInt(id) },
    data: {
      deleted: 1,
      update_time: new Date(),
    },
  });
};

export const updateStatus = async (id: number, status: number): Promise<void> => {
  const user = await prisma.sys_user.findUnique({
    where: {
      id: BigInt(id),
      deleted: 0,
    },
  });

  if (!user) {
    throw new NotFoundException('用户不存在');
  }

  await prisma.sys_user.update({
    where: { id: BigInt(id) },
    data: { status },
  });
};

export const resetPassword = async (id: number, password: string): Promise<void> => {
  const user = await prisma.sys_user.findUnique({
    where: {
      id: BigInt(id),
      deleted: 0,
    },
  });

  if (!user) {
    throw new NotFoundException('用户不存在');
  }

  if (password.length < 6) {
    throw new BusinessException('密码长度不能少于6位');
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  await prisma.sys_user.update({
    where: { id: BigInt(id) },
    data: { password: hashedPassword },
  });
};

export const listAll = async (): Promise<UserItem[]> => {
  const users = await prisma.sys_user.findMany({
    where: {
      deleted: 0,
      status: StatusEnum.ENABLED,
    },
    include: {
      dept: true,
      user_roles: true,
    },
    orderBy: {
      create_time: 'desc',
    },
  });

  return users.map(transformUser);
};

export default {
  list,
  getById,
  create,
  update,
  remove,
  updateStatus,
  resetPassword,
  listAll,
};
