import prisma from '../common/prisma.js';
import { BusinessException, NotFoundException } from '../common/error.js';
import logger from '../common/logger.js';
import type {
  MenuItem,
  MenuTreeItem,
  PageRequest,
} from '../../shared/types/index.js';
import { StatusEnum, MenuTypeEnum } from '../../shared/enums/index.js';

const transformMenu = (menu: any): MenuItem => {
  return {
    id: Number(menu.id),
    parentId: Number(menu.parent_id),
    name: menu.menu_name,
    type: menu.menu_type,
    path: menu.path || undefined,
    component: menu.component || undefined,
    perms: menu.perms || undefined,
    icon: menu.icon || undefined,
    sort: menu.sort_order,
    status: menu.status,
    visible: menu.visible,
    redirect: undefined,
    alwaysShow: undefined,
    keepAlive: menu.is_cache,
    createTime: menu.create_time?.toISOString(),
    updateTime: menu.update_time?.toISOString(),
  };
};

export const list = async (
  params: PageRequest & {
    menuName?: string;
    status?: number;
  }
): Promise<MenuTreeItem[]> => {
  const { menuName, status } = params;

  const where: any = {
    deleted: 0,
  };

  if (menuName) {
    where.menu_name = {
      contains: menuName,
    };
  }

  if (status !== undefined) {
    where.status = status;
  }

  const menus = await prisma.sys_menu.findMany({
    where,
    orderBy: {
      sort_order: 'asc',
    },
  });

  const menuItems = menus.map(transformMenu);
  return buildTree(menuItems);
};

export const getById = async (id: number): Promise<MenuItem | null> => {
  const menu = await prisma.sys_menu.findUnique({
    where: {
      id: BigInt(id),
      deleted: 0,
    },
  });

  return menu ? transformMenu(menu) : null;
};

export const create = async (data: MenuItem): Promise<MenuItem> => {
  if (data.parentId > 0) {
    const parentMenu = await prisma.sys_menu.findUnique({
      where: {
        id: BigInt(data.parentId),
        deleted: 0,
      },
    });

    if (!parentMenu) {
      throw new NotFoundException('上级菜单不存在');
    }

    if (parentMenu.menu_type === MenuTypeEnum.BUTTON) {
      throw new BusinessException('上级菜单不能是按钮类型');
    }
  }

  const menu = await prisma.sys_menu.create({
    data: {
      parent_id: BigInt(data.parentId || 0),
      menu_name: data.name,
      menu_type: data.type,
      path: data.path,
      component: data.component,
      perms: data.perms,
      icon: data.icon,
      sort_order: data.sort,
      status: data.status ?? StatusEnum.ENABLED,
      visible: data.visible ?? 1,
      is_cache: data.keepAlive ?? 0,
    },
  });

  return transformMenu(menu);
};

export const update = async (id: number, data: MenuItem): Promise<MenuItem> => {
  const existingMenu = await prisma.sys_menu.findUnique({
    where: {
      id: BigInt(id),
      deleted: 0,
    },
  });

  if (!existingMenu) {
    throw new NotFoundException('菜单不存在');
  }

  if (data.parentId !== undefined && data.parentId > 0) {
    if (data.parentId === id) {
      throw new BusinessException('上级菜单不能是自己');
    }

    const parentMenu = await prisma.sys_menu.findUnique({
      where: {
        id: BigInt(data.parentId),
        deleted: 0,
      },
    });

    if (!parentMenu) {
      throw new NotFoundException('上级菜单不存在');
    }

    if (parentMenu.menu_type === MenuTypeEnum.BUTTON) {
      throw new BusinessException('上级菜单不能是按钮类型');
    }

    const childIds = await getChildMenuIds(id);
    if (childIds.includes(data.parentId)) {
      throw new BusinessException('上级菜单不能是自己的子菜单');
    }
  }

  const menu = await prisma.sys_menu.update({
    where: { id: BigInt(id) },
    data: {
      parent_id: data.parentId !== undefined ? BigInt(data.parentId) : existingMenu.parent_id,
      menu_name: data.name,
      menu_type: data.type,
      path: data.path,
      component: data.component,
      perms: data.perms,
      icon: data.icon,
      sort_order: data.sort,
      status: data.status,
      visible: data.visible,
      is_cache: data.keepAlive,
    },
  });

  return transformMenu(menu);
};

export const remove = async (id: number): Promise<void> => {
  const menu = await prisma.sys_menu.findUnique({
    where: {
      id: BigInt(id),
      deleted: 0,
    },
  });

  if (!menu) {
    throw new NotFoundException('菜单不存在');
  }

  const childCount = await prisma.sys_menu.count({
    where: {
      parent_id: BigInt(id),
      deleted: 0,
    },
  });

  if (childCount > 0) {
    throw new BusinessException('存在子菜单，不能删除');
  }

  const roleMenuCount = await prisma.sys_role_menu.count({
    where: { menu_id: BigInt(id) },
  });

  if (roleMenuCount > 0) {
    throw new BusinessException('该菜单已被角色使用，不能删除');
  }

  await prisma.$transaction(async (tx: any) => {
    await tx.sys_role_menu.deleteMany({
      where: { menu_id: BigInt(id) },
    });

    await tx.sys_menu.update({
      where: { id: BigInt(id) },
      data: {
        deleted: 1,
        update_time: new Date(),
      },
    });
  });
};

export const buildTree = (menus: MenuItem[], parentId: number = 0): MenuTreeItem[] => {
  return menus
    .filter((menu) => menu.parentId === parentId)
    .sort((a, b) => a.sort - b.sort)
    .map((menu) => ({
      ...menu,
      children: buildTree(menus, menu.id),
    }));
};

export const getMenusByUserId = async (userId: number): Promise<MenuTreeItem[]> => {
  const user = await prisma.sys_user.findUnique({
    where: {
      id: BigInt(userId),
      deleted: 0,
    },
    include: {
      user_roles: {
        include: {
          role: {
            include: {
              role_menus: {
                include: {
                  menu: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!user) {
    throw new NotFoundException('用户不存在');
  }

  const menuMap = new Map<number, MenuItem>();
  user.user_roles.forEach((ur: any) => {
    if (ur.role.status === StatusEnum.ENABLED && ur.role.deleted === 0) {
      ur.role.role_menus.forEach((rm: any) => {
        if (
          rm.menu.status === StatusEnum.ENABLED &&
          rm.menu.deleted === 0 &&
          rm.menu.menu_type !== MenuTypeEnum.BUTTON
        ) {
          const menuId = Number(rm.menu.id);
          if (!menuMap.has(menuId)) {
            menuMap.set(menuId, transformMenu(rm.menu));
          }
        }
      });
    }
  });

  const menus = Array.from(menuMap.values());

  const parentIds = new Set<number>();
  menus.forEach((menu) => {
    if (menu.parentId > 0) {
      parentIds.add(menu.parentId);
    }
  });

  for (const parentId of parentIds) {
    if (!menuMap.has(parentId)) {
      const parentMenu = await prisma.sys_menu.findUnique({
        where: {
          id: BigInt(parentId),
          deleted: 0,
          status: StatusEnum.ENABLED,
        },
      });
      if (parentMenu && parentMenu.menu_type !== MenuTypeEnum.BUTTON) {
        menuMap.set(parentId, transformMenu(parentMenu));
      }
    }
  }

  const allMenus = Array.from(menuMap.values());
  return buildTree(allMenus);
};

export const getPermissionsByUserId = async (userId: number): Promise<string[]> => {
  const user = await prisma.sys_user.findUnique({
    where: {
      id: BigInt(userId),
      deleted: 0,
    },
    include: {
      user_roles: {
        include: {
          role: {
            include: {
              role_menus: {
                include: {
                  menu: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!user) {
    throw new NotFoundException('用户不存在');
  }

  const permissions = new Set<string>();
  user.user_roles.forEach((ur: any) => {
    if (ur.role.status === StatusEnum.ENABLED && ur.role.deleted === 0) {
      ur.role.role_menus.forEach((rm: any) => {
        if (
          rm.menu.perms &&
          rm.menu.status === StatusEnum.ENABLED &&
          rm.menu.deleted === 0
        ) {
          permissions.add(rm.menu.perms);
        }
      });
    }
  });

  return Array.from(permissions);
};

const getChildMenuIds = async (parentId: number): Promise<number[]> => {
  const childIds: number[] = [];

  const children = await prisma.sys_menu.findMany({
    where: {
      parent_id: BigInt(parentId),
      deleted: 0,
    },
    select: { id: true },
  });

  for (const child of children) {
    const id = Number(child.id);
    childIds.push(id);
    const grandChildren = await getChildMenuIds(id);
    childIds.push(...grandChildren);
  }

  return childIds;
};

export default {
  list,
  getById,
  create,
  update,
  remove,
  buildTree,
  getMenusByUserId,
  getPermissionsByUserId,
};
