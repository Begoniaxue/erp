import prisma from '../common/prisma.js';
import { BusinessException, NotFoundException } from '../common/error.js';
import logger from '../common/logger.js';
import type {
  DeptItem,
  DeptTreeItem,
  PageRequest,
} from '../../shared/types/index.js';
import { StatusEnum } from '../../shared/enums/index.js';

const transformDept = (dept: any): DeptItem => {
  return {
    id: Number(dept.id),
    parentId: Number(dept.parent_id),
    name: dept.dept_name,
    leader: dept.leader || undefined,
    phone: dept.phone || undefined,
    email: dept.email || undefined,
    sort: dept.dept_sort,
    status: dept.status,
    createTime: dept.create_time?.toISOString(),
    updateTime: dept.update_time?.toISOString(),
  };
};

const generateDeptCode = (): string => {
  return `DEPT${Date.now()}${Math.floor(Math.random() * 1000)}`;
};

export const list = async (
  params: PageRequest & {
    deptName?: string;
    status?: number;
  }
): Promise<DeptTreeItem[]> => {
  const { deptName, status } = params;

  const where: any = {
    deleted: 0,
  };

  if (deptName) {
    where.dept_name = {
      contains: deptName,
    };
  }

  if (status !== undefined) {
    where.status = status;
  }

  const depts = await prisma.sys_dept.findMany({
    where,
    orderBy: {
      dept_sort: 'asc',
    },
  });

  const deptItems = depts.map(transformDept);
  return buildTree(deptItems);
};

export const getById = async (id: number): Promise<DeptItem | null> => {
  const dept = await prisma.sys_dept.findUnique({
    where: {
      id: BigInt(id),
      deleted: 0,
    },
  });

  return dept ? transformDept(dept) : null;
};

export const create = async (data: DeptItem): Promise<DeptItem> => {
  if (data.parentId > 0) {
    const parentDept = await prisma.sys_dept.findUnique({
      where: {
        id: BigInt(data.parentId),
        deleted: 0,
      },
    });

    if (!parentDept) {
      throw new NotFoundException('上级部门不存在');
    }
  }

  const deptCode = generateDeptCode();

  const dept = await prisma.sys_dept.create({
    data: {
      parent_id: BigInt(data.parentId || 0),
      dept_name: data.name,
      dept_code: deptCode,
      dept_sort: data.sort,
      leader: data.leader,
      phone: data.phone,
      email: data.email,
      status: data.status ?? StatusEnum.ENABLED,
    },
  });

  return transformDept(dept);
};

export const update = async (id: number, data: DeptItem): Promise<DeptItem> => {
  const existingDept = await prisma.sys_dept.findUnique({
    where: {
      id: BigInt(id),
      deleted: 0,
    },
  });

  if (!existingDept) {
    throw new NotFoundException('部门不存在');
  }

  if (data.parentId !== undefined && data.parentId > 0) {
    if (data.parentId === id) {
      throw new BusinessException('上级部门不能是自己');
    }

    const parentDept = await prisma.sys_dept.findUnique({
      where: {
        id: BigInt(data.parentId),
        deleted: 0,
      },
    });

    if (!parentDept) {
      throw new NotFoundException('上级部门不存在');
    }

    const childIds = await getChildIds(id);
    if (childIds.includes(data.parentId)) {
      throw new BusinessException('上级部门不能是自己的子部门');
    }
  }

  const dept = await prisma.sys_dept.update({
    where: { id: BigInt(id) },
    data: {
      parent_id: data.parentId !== undefined ? BigInt(data.parentId) : existingDept.parent_id,
      dept_name: data.name,
      dept_sort: data.sort,
      leader: data.leader,
      phone: data.phone,
      email: data.email,
      status: data.status,
    },
  });

  return transformDept(dept);
};

export const remove = async (id: number): Promise<void> => {
  const dept = await prisma.sys_dept.findUnique({
    where: {
      id: BigInt(id),
      deleted: 0,
    },
  });

  if (!dept) {
    throw new NotFoundException('部门不存在');
  }

  const childCount = await prisma.sys_dept.count({
    where: {
      parent_id: BigInt(id),
      deleted: 0,
    },
  });

  if (childCount > 0) {
    throw new BusinessException('存在子部门，不能删除');
  }

  const userCount = await prisma.sys_user.count({
    where: {
      dept_id: BigInt(id),
      deleted: 0,
    },
  });

  if (userCount > 0) {
    throw new BusinessException('该部门下存在用户，不能删除');
  }

  const employeeCount = await prisma.sys_employee.count({
    where: {
      dept_id: BigInt(id),
      deleted: 0,
    },
  });

  if (employeeCount > 0) {
    throw new BusinessException('该部门下存在员工，不能删除');
  }

  await prisma.sys_dept.update({
    where: { id: BigInt(id) },
    data: {
      deleted: 1,
      update_time: new Date(),
    },
  });
};

export const listAll = async (): Promise<DeptItem[]> => {
  const depts = await prisma.sys_dept.findMany({
    where: {
      deleted: 0,
      status: StatusEnum.ENABLED,
    },
    orderBy: {
      dept_sort: 'asc',
    },
  });

  return depts.map(transformDept);
};

export const buildTree = (depts: DeptItem[], parentId: number = 0): DeptTreeItem[] => {
  return depts
    .filter((dept) => dept.parentId === parentId)
    .sort((a, b) => a.sort - b.sort)
    .map((dept) => ({
      ...dept,
      children: buildTree(depts, dept.id),
    }));
};

export const getChildIds = async (deptId: number): Promise<number[]> => {
  const childIds: number[] = [];

  const children = await prisma.sys_dept.findMany({
    where: {
      parent_id: BigInt(deptId),
      deleted: 0,
    },
    select: { id: true },
  });

  for (const child of children) {
    const id = Number(child.id);
    childIds.push(id);
    const grandChildren = await getChildIds(id);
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
  listAll,
  buildTree,
  getChildIds,
};
