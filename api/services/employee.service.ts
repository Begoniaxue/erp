import * as fs from 'fs';
import * as path from 'path';
import xlsx from 'xlsx';
import prisma from '../common/prisma.js';
import { BusinessException, NotFoundException } from '../common/error.js';
import logger from '../common/logger.js';
import type {
  EmployeeItem,
  EmployeeCreateRequest,
  EmployeeUpdateRequest,
  EmployeeAttachment,
  PageResponse,
  PageRequest,
} from '../../shared/types/index.js';
import { StatusEnum, EmployeeStatusEnum } from '../../shared/enums/index.js';

const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads';
const MAX_FILE_SIZE = Number(process.env.MAX_FILE_SIZE) || 10485760;

const ensureUploadDir = (): void => {
  const dir = path.resolve(UPLOAD_DIR);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

const transformEmployee = (employee: any): EmployeeItem => {
  return {
    id: Number(employee.id),
    employeeNo: employee.employee_no,
    name: employee.employee_name,
    gender: employee.gender,
    birthday: employee.birthday?.toISOString().split('T')[0],
    idCard: employee.id_card || undefined,
    phone: employee.phone || undefined,
    email: employee.email || undefined,
    address: employee.address || undefined,
    deptId: employee.dept_id ? Number(employee.dept_id) : undefined,
    deptName: employee.dept?.dept_name || undefined,
    positionId: employee.position_id ? Number(employee.position_id) : undefined,
    positionName: employee.position?.position_name || undefined,
    entryDate: employee.entry_date?.toISOString().split('T')[0],
    status: employee.employee_status,
    remark: employee.remark || undefined,
    attachments: employee.attachments?.map(transformAttachment) || [],
    createTime: employee.create_time?.toISOString(),
    updateTime: employee.update_time?.toISOString(),
  };
};

const transformAttachment = (attachment: any): EmployeeAttachment => {
  return {
    id: Number(attachment.id),
    employeeId: Number(attachment.employee_id),
    name: attachment.file_name,
    url: attachment.file_path,
    size: attachment.file_size ? Number(attachment.file_size) : undefined,
    type: attachment.file_type || undefined,
    createTime: attachment.create_time?.toISOString(),
  };
};

const parseDate = (dateStr: string | undefined): Date | null => {
  if (!dateStr) return null;
  const date = new Date(dateStr);
  return isNaN(date.getTime()) ? null : date;
};

export const list = async (
  params: PageRequest & {
    employeeNo?: string;
    employeeName?: string;
    phone?: string;
    deptId?: number;
    positionId?: number;
    status?: number;
  }
): Promise<PageResponse<EmployeeItem>> => {
  const {
    pageNum = 1,
    pageSize = 10,
    employeeNo,
    employeeName,
    phone,
    deptId,
    positionId,
    status,
    orderByColumn = 'create_time',
    isAsc = 'desc',
  } = params;

  const where: any = {
    deleted: 0,
  };

  if (employeeNo) {
    where.employee_no = {
      contains: employeeNo,
    };
  }

  if (employeeName) {
    where.employee_name = {
      contains: employeeName,
    };
  }

  if (phone) {
    where.phone = {
      contains: phone,
    };
  }

  if (deptId) {
    where.dept_id = BigInt(deptId);
  }

  if (positionId) {
    where.position_id = BigInt(positionId);
  }

  if (status !== undefined) {
    where.employee_status = status;
  }

  const orderBy: any = {};
  orderBy[orderByColumn] = isAsc === 'asc' ? 'asc' : 'desc';

  const [total, employees] = await Promise.all([
    prisma.sys_employee.count({ where }),
    prisma.sys_employee.findMany({
      where,
      include: {
        dept: true,
        position: true,
        attachments: {
          where: { deleted: 0 },
        },
      },
      orderBy,
      skip: (pageNum - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return {
    total,
    list: employees.map(transformEmployee),
    pageNum,
    pageSize,
    pages: Math.ceil(total / pageSize),
  };
};

export const getById = async (id: number): Promise<EmployeeItem | null> => {
  const employee = await prisma.sys_employee.findUnique({
    where: {
      id: BigInt(id),
      deleted: 0,
    },
    include: {
      dept: true,
      position: true,
      attachments: {
        where: { deleted: 0 },
      },
    },
  });

  return employee ? transformEmployee(employee) : null;
};

export const create = async (
  data: EmployeeCreateRequest,
  files?: any[]
): Promise<EmployeeItem> => {
  const existingEmployee = await prisma.sys_employee.findUnique({
    where: {
      employee_no: data.employeeNo,
      deleted: 0,
    },
  });

  if (existingEmployee) {
    throw new BusinessException('员工编号已存在');
  }

  const employee = await prisma.$transaction(async (tx: any) => {
    const newEmployee = await tx.sys_employee.create({
      data: {
        employee_no: data.employeeNo,
        employee_name: data.name,
        gender: data.gender ?? 1,
        birthday: parseDate(data.birthday),
        id_card: data.idCard,
        phone: data.phone,
        email: data.email,
        address: data.address,
        dept_id: data.deptId ? BigInt(data.deptId) : null,
        position_id: data.positionId ? BigInt(data.positionId) : null,
        entry_date: parseDate(data.entryDate),
        employee_status: data.status ?? EmployeeStatusEnum.ACTIVE,
        remark: data.remark,
      },
      include: {
        dept: true,
        position: true,
        attachments: true,
      },
    });

    if (files && files.length > 0) {
      ensureUploadDir();
      const attachments: any[] = [];

      for (const file of files) {
        if (file.size > MAX_FILE_SIZE) {
          throw new BusinessException(`文件 ${file.originalname} 超过大小限制`);
        }

        const ext = path.extname(file.originalname);
        const fileName = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}${ext}`;
        const filePath = path.join(UPLOAD_DIR, fileName);

        fs.writeFileSync(filePath, file.buffer);

        const attachment = await tx.sys_employee_attachment.create({
          data: {
            employee_id: newEmployee.id,
            file_name: file.originalname,
            file_path: filePath,
            file_size: BigInt(file.size),
            file_type: file.mimetype,
          },
        });

        attachments.push(attachment);
      }

      newEmployee.attachments = attachments;
    }

    return newEmployee;
  });

  return transformEmployee(employee);
};

export const update = async (
  id: number,
  data: EmployeeUpdateRequest,
  files?: any[]
): Promise<EmployeeItem> => {
  const existingEmployee = await prisma.sys_employee.findUnique({
    where: {
      id: BigInt(id),
      deleted: 0,
    },
  });

  if (!existingEmployee) {
    throw new NotFoundException('员工不存在');
  }

  if (data.employeeNo && data.employeeNo !== existingEmployee.employee_no) {
    const duplicateEmployee = await prisma.sys_employee.findUnique({
      where: {
        employee_no: data.employeeNo,
        deleted: 0,
      },
    });

    if (duplicateEmployee) {
      throw new BusinessException('员工编号已存在');
    }
  }

  const employee = await prisma.$transaction(async (tx: any) => {
    const updatedEmployee = await tx.sys_employee.update({
      where: { id: BigInt(id) },
      data: {
        employee_no: data.employeeNo,
        employee_name: data.name,
        gender: data.gender,
        birthday: data.birthday !== undefined ? parseDate(data.birthday) : existingEmployee.birthday,
        id_card: data.idCard,
        phone: data.phone,
        email: data.email,
        address: data.address,
        dept_id: data.deptId !== undefined ? BigInt(data.deptId) : existingEmployee.dept_id,
        position_id: data.positionId !== undefined ? BigInt(data.positionId) : existingEmployee.position_id,
        entry_date: data.entryDate !== undefined ? parseDate(data.entryDate) : existingEmployee.entry_date,
        employee_status: data.status,
        remark: data.remark,
      },
      include: {
        dept: true,
        position: true,
        attachments: {
          where: { deleted: 0 },
        },
      },
    });

    if (files && files.length > 0) {
      ensureUploadDir();
      const attachments: any[] = [...updatedEmployee.attachments];

      for (const file of files) {
        if (file.size > MAX_FILE_SIZE) {
          throw new BusinessException(`文件 ${file.originalname} 超过大小限制`);
        }

        const ext = path.extname(file.originalname);
        const fileName = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}${ext}`;
        const filePath = path.join(UPLOAD_DIR, fileName);

        fs.writeFileSync(filePath, file.buffer);

        const attachment = await tx.sys_employee_attachment.create({
          data: {
            employee_id: BigInt(id),
            file_name: file.originalname,
            file_path: filePath,
            file_size: BigInt(file.size),
            file_type: file.mimetype,
          },
        });

        attachments.push(attachment);
      }

      updatedEmployee.attachments = attachments;
    }

    return updatedEmployee;
  });

  return transformEmployee(employee);
};

export const remove = async (id: number): Promise<void> => {
  const employee = await prisma.sys_employee.findUnique({
    where: {
      id: BigInt(id),
      deleted: 0,
    },
  });

  if (!employee) {
    throw new NotFoundException('员工不存在');
  }

  await prisma.$transaction(async (tx: any) => {
    await tx.sys_employee_attachment.updateMany({
      where: { employee_id: BigInt(id), deleted: 0 },
      data: {
        deleted: 1,
        update_time: new Date(),
      },
    });

    await tx.sys_employee.update({
      where: { id: BigInt(id) },
      data: {
        deleted: 1,
        update_time: new Date(),
      },
    });
  });
};

export const importData = async (
  file: any
): Promise<{ success: number; fail: number; msg: string }> => {
  let success = 0;
  let fail = 0;
  const errors: string[] = [];

  try {
    const workbook = xlsx.read(file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = xlsx.utils.sheet_to_json(worksheet);

    await prisma.$transaction(async (tx: any) => {
      for (let i = 0; i < data.length; i++) {
        try {
          const row = data[i] as any;

          if (!row['员工编号'] || !row['姓名']) {
            errors.push(`第 ${i + 2} 行：员工编号和姓名不能为空`);
            fail++;
            continue;
          }

          const existingEmployee = await tx.sys_employee.findUnique({
            where: {
              employee_no: String(row['员工编号']),
              deleted: 0,
            },
          });

          if (existingEmployee) {
            errors.push(`第 ${i + 2} 行：员工编号 ${row['员工编号']} 已存在`);
            fail++;
            continue;
          }

          await tx.sys_employee.create({
            data: {
              employee_no: String(row['员工编号']),
              employee_name: String(row['姓名']),
              gender: row['性别'] === '女' ? 2 : row['性别'] === '男' ? 1 : 0,
              phone: row['手机号'] ? String(row['手机号']) : null,
              email: row['邮箱'] ? String(row['邮箱']) : null,
              id_card: row['身份证号'] ? String(row['身份证号']) : null,
              employee_status: row['状态'] === '离职' ? 0 : 1,
              remark: row['备注'] ? String(row['备注']) : null,
            },
          });

          success++;
        } catch (error) {
          errors.push(`第 ${i + 2} 行：${error instanceof Error ? error.message : '导入失败'}`);
          fail++;
        }
      }
    });

    return {
      success,
      fail,
      msg: errors.length > 0 ? errors.join('；') : '导入完成',
    };
  } catch (error) {
    logger.error('导入员工数据失败:', error);
    throw new BusinessException('导入失败：文件格式不正确');
  }
};

export const exportData = async (params: any): Promise<Buffer> => {
  const { employeeNo, employeeName, phone, deptId, positionId, status } = params;

  const where: any = {
    deleted: 0,
  };

  if (employeeNo) {
    where.employee_no = { contains: employeeNo };
  }

  if (employeeName) {
    where.employee_name = { contains: employeeName };
  }

  if (phone) {
    where.phone = { contains: phone };
  }

  if (deptId) {
    where.dept_id = BigInt(deptId);
  }

  if (positionId) {
    where.position_id = BigInt(positionId);
  }

  if (status !== undefined) {
    where.employee_status = status;
  }

  const employees = await prisma.sys_employee.findMany({
    where,
    include: {
      dept: true,
      position: true,
    },
    orderBy: { create_time: 'desc' },
  });

  const exportData = employees.map((emp: any) => ({
    员工编号: emp.employee_no,
    姓名: emp.employee_name,
    性别: emp.gender === 1 ? '男' : emp.gender === 2 ? '女' : '未知',
    手机号: emp.phone || '',
    邮箱: emp.email || '',
    身份证号: emp.id_card || '',
    部门: emp.dept?.dept_name || '',
    职位: emp.position?.position_name || '',
    入职日期: emp.entry_date ? emp.entry_date.toISOString().split('T')[0] : '',
    状态: emp.employee_status === 1 ? '在职' : '离职',
    备注: emp.remark || '',
  }));

  const worksheet = xlsx.utils.json_to_sheet(exportData);
  const workbook = xlsx.utils.book_new();
  xlsx.utils.book_append_sheet(workbook, worksheet, '员工数据');

  return xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' });
};

export const uploadAttachment = async (
  employeeId: number,
  file: any
): Promise<EmployeeAttachment> => {
  const employee = await prisma.sys_employee.findUnique({
    where: {
      id: BigInt(employeeId),
      deleted: 0,
    },
  });

  if (!employee) {
    throw new NotFoundException('员工不存在');
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new BusinessException('文件超过大小限制');
  }

  ensureUploadDir();

  const ext = path.extname(file.originalname);
  const fileName = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}${ext}`;
  const filePath = path.join(UPLOAD_DIR, fileName);

  fs.writeFileSync(filePath, file.buffer);

  const attachment = await prisma.sys_employee_attachment.create({
    data: {
      employee_id: BigInt(employeeId),
      file_name: file.originalname,
      file_path: filePath,
      file_size: BigInt(file.size),
      file_type: file.mimetype,
    },
  });

  return transformAttachment(attachment);
};

export const deleteAttachment = async (attachmentId: number): Promise<void> => {
  const attachment = await prisma.sys_employee_attachment.findUnique({
    where: {
      id: BigInt(attachmentId),
      deleted: 0,
    },
  });

  if (!attachment) {
    throw new NotFoundException('附件不存在');
  }

  await prisma.$transaction(async (tx: any) => {
    if (fs.existsSync(attachment.file_path)) {
      try {
        fs.unlinkSync(attachment.file_path);
      } catch (error) {
        logger.error('删除文件失败:', error);
      }
    }

    await tx.sys_employee_attachment.update({
      where: { id: BigInt(attachmentId) },
      data: {
        deleted: 1,
        update_time: new Date(),
      },
    });
  });
};

export const getAttachments = async (employeeId: number): Promise<EmployeeAttachment[]> => {
  const employee = await prisma.sys_employee.findUnique({
    where: {
      id: BigInt(employeeId),
      deleted: 0,
    },
  });

  if (!employee) {
    throw new NotFoundException('员工不存在');
  }

  const attachments = await prisma.sys_employee_attachment.findMany({
    where: {
      employee_id: BigInt(employeeId),
      deleted: 0,
    },
    orderBy: { create_time: 'desc' },
  });

  return attachments.map(transformAttachment);
};

export default {
  list,
  getById,
  create,
  update,
  remove,
  importData,
  exportData,
  uploadAttachment,
  deleteAttachment,
  getAttachments,
};
