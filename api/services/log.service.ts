import prisma from '../common/prisma.js';
import { BusinessException } from '../common/error.js';
import logger from '../common/logger.js';
import type {
  OperationLogItem,
  LoginLogItem,
  PageResponse,
  PageRequest,
} from '../../shared/types/index.js';

const transformOperationLog = (log: any): OperationLogItem => {
  return {
    id: Number(log.id),
    module: log.title || undefined,
    description: undefined,
    type: log.business_type?.toString() || undefined,
    method: log.request_method || undefined,
    params: log.oper_param || undefined,
    ip: log.oper_ip || undefined,
    location: log.oper_location || undefined,
    os: undefined,
    browser: undefined,
    operatorId: log.operator_id ? Number(log.operator_id) : undefined,
    operatorName: log.oper_name || undefined,
    status: log.status,
    errorMsg: log.error_msg || undefined,
    costTime: log.cost_time ? Number(log.cost_time) : undefined,
    createTime: log.oper_time?.toISOString(),
  };
};

const transformLoginLog = (log: any): LoginLogItem => {
  return {
    id: Number(log.id),
    username: log.login_name || undefined,
    ip: log.login_ip || undefined,
    location: log.login_location || undefined,
    os: log.os || undefined,
    browser: log.browser || undefined,
    status: log.status,
    errorMsg: log.msg || undefined,
    loginTime: log.login_time?.toISOString(),
  };
};

export const operationLogList = async (
  params: PageRequest & {
    module?: string;
    operatorName?: string;
    type?: string;
    status?: number;
    beginTime?: string;
    endTime?: string;
  }
): Promise<PageResponse<OperationLogItem>> => {
  const {
    pageNum = 1,
    pageSize = 10,
    module,
    operatorName,
    type,
    status,
    beginTime,
    endTime,
    orderByColumn = 'oper_time',
    isAsc = 'desc',
  } = params;

  const where: any = {};

  if (module) {
    where.title = {
      contains: module,
    };
  }

  if (operatorName) {
    where.oper_name = {
      contains: operatorName,
    };
  }

  if (type) {
    where.business_type = Number(type);
  }

  if (status !== undefined) {
    where.status = status;
  }

  if (beginTime) {
    where.oper_time = {
      gte: new Date(beginTime),
    };
  }

  if (endTime) {
    where.oper_time = {
      ...where.oper_time,
      lte: new Date(endTime),
    };
  }

  const orderBy: any = {};
  orderBy[orderByColumn] = isAsc === 'asc' ? 'asc' : 'desc';

  const [total, logs] = await Promise.all([
    prisma.sys_operation_log.count({ where }),
    prisma.sys_operation_log.findMany({
      where,
      orderBy,
      skip: (pageNum - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return {
    total,
    list: logs.map(transformOperationLog),
    pageNum,
    pageSize,
    pages: Math.ceil(total / pageSize),
  };
};

export const loginLogList = async (
  params: PageRequest & {
    username?: string;
    status?: number;
    beginTime?: string;
    endTime?: string;
  }
): Promise<PageResponse<LoginLogItem>> => {
  const {
    pageNum = 1,
    pageSize = 10,
    username,
    status,
    beginTime,
    endTime,
    orderByColumn = 'login_time',
    isAsc = 'desc',
  } = params;

  const where: any = {};

  if (username) {
    where.login_name = {
      contains: username,
    };
  }

  if (status !== undefined) {
    where.status = status;
  }

  if (beginTime) {
    where.login_time = {
      gte: new Date(beginTime),
    };
  }

  if (endTime) {
    where.login_time = {
      ...where.login_time,
      lte: new Date(endTime),
    };
  }

  const orderBy: any = {};
  orderBy[orderByColumn] = isAsc === 'asc' ? 'asc' : 'desc';

  const [total, logs] = await Promise.all([
    prisma.sys_login_log.count({ where }),
    prisma.sys_login_log.findMany({
      where,
      orderBy,
      skip: (pageNum - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return {
    total,
    list: logs.map(transformLoginLog),
    pageNum,
    pageSize,
    pages: Math.ceil(total / pageSize),
  };
};

export const createOperationLog = async (data: OperationLogItem): Promise<void> => {
  setImmediate(async () => {
    try {
      await prisma.sys_operation_log.create({
        data: {
          title: data.module,
          business_type: data.type ? Number(data.type) : 0,
          request_method: data.method,
          oper_name: data.operatorName,
          oper_ip: data.ip,
          oper_location: data.location,
          oper_param: data.params,
          json_result: undefined,
          status: data.status,
          error_msg: data.errorMsg,
          oper_time: data.createTime ? new Date(data.createTime) : new Date(),
          cost_time: data.costTime ? BigInt(data.costTime) : BigInt(0),
        },
      });
    } catch (error) {
      logger.error('记录操作日志失败:', error);
    }
  });
};

export const createLoginLog = async (data: LoginLogItem): Promise<void> => {
  setImmediate(async () => {
    try {
      await prisma.sys_login_log.create({
        data: {
          login_name: data.username,
          login_ip: data.ip,
          login_location: data.location,
          browser: data.browser,
          os: data.os,
          status: data.status,
          msg: data.errorMsg,
          login_time: data.loginTime ? new Date(data.loginTime) : new Date(),
        },
      });
    } catch (error) {
      logger.error('记录登录日志失败:', error);
    }
  });
};

export const deleteOperationLog = async (ids: number[]): Promise<void> => {
  if (!ids || ids.length === 0) {
    throw new BusinessException('请选择要删除的记录');
  }

  await prisma.sys_operation_log.deleteMany({
    where: {
      id: {
        in: ids.map((id) => BigInt(id)),
      },
    },
  });
};

export const deleteLoginLog = async (ids: number[]): Promise<void> => {
  if (!ids || ids.length === 0) {
    throw new BusinessException('请选择要删除的记录');
  }

  await prisma.sys_login_log.deleteMany({
    where: {
      id: {
        in: ids.map((id) => BigInt(id)),
      },
    },
  });
};

export const cleanOperationLog = async (): Promise<void> => {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  await prisma.sys_operation_log.deleteMany({
    where: {
      oper_time: {
        lt: sevenDaysAgo,
      },
    },
  });
};

export const cleanLoginLog = async (): Promise<void> => {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  await prisma.sys_login_log.deleteMany({
    where: {
      login_time: {
        lt: sevenDaysAgo,
      },
    },
  });
};

export const exportOperationLog = async (params: any): Promise<Buffer> => {
  const { module, operatorName, type, status, beginTime, endTime } = params;

  const where: any = {};

  if (module) {
    where.title = { contains: module };
  }

  if (operatorName) {
    where.oper_name = { contains: operatorName };
  }

  if (type) {
    where.business_type = Number(type);
  }

  if (status !== undefined) {
    where.status = status;
  }

  if (beginTime) {
    where.oper_time = { gte: new Date(beginTime) };
  }

  if (endTime) {
    where.oper_time = { ...where.oper_time, lte: new Date(endTime) };
  }

  const logs = await prisma.sys_operation_log.findMany({
    where,
    orderBy: { oper_time: 'desc' },
  });

  const exportData = logs.map((log: any) => ({
    系统模块: log.title || '',
    操作类型: log.business_type || '',
    操作方法: log.request_method || '',
    操作人员: log.oper_name || '',
    操作地址: log.oper_ip || '',
    操作地点: log.oper_location || '',
    操作状态: log.status === 1 ? '成功' : '失败',
    错误消息: log.error_msg || '',
    操作时间: log.oper_time?.toISOString() || '',
    消耗时间: log.cost_time ? `${log.cost_time}ms` : '',
  }));

  const xlsxModule = await import('xlsx');
  const xlsx = xlsxModule.default;
  const worksheet = xlsx.utils.json_to_sheet(exportData);
  const workbook = xlsx.utils.book_new();
  xlsx.utils.book_append_sheet(workbook, worksheet, '操作日志');

  return xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' });
};

export const exportLoginLog = async (params: any): Promise<Buffer> => {
  const { username, status, beginTime, endTime } = params;

  const where: any = {};

  if (username) {
    where.login_name = { contains: username };
  }

  if (status !== undefined) {
    where.status = status;
  }

  if (beginTime) {
    where.login_time = { gte: new Date(beginTime) };
  }

  if (endTime) {
    where.login_time = { ...where.login_time, lte: new Date(endTime) };
  }

  const logs = await prisma.sys_login_log.findMany({
    where,
    orderBy: { login_time: 'desc' },
  });

  const exportData = logs.map((log: any) => ({
    用户名称: log.login_name || '',
    登录地址: log.login_ip || '',
    登录地点: log.login_location || '',
    浏览器: log.browser || '',
    操作系统: log.os || '',
    登录状态: log.status === 1 ? '成功' : '失败',
    错误消息: log.msg || '',
    登录时间: log.login_time?.toISOString() || '',
  }));

  const xlsxModule = await import('xlsx');
  const xlsx = xlsxModule.default;
  const worksheet = xlsx.utils.json_to_sheet(exportData);
  const workbook = xlsx.utils.book_new();
  xlsx.utils.book_append_sheet(workbook, worksheet, '登录日志');

  return xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' });
};

export default {
  operationLogList,
  loginLogList,
  createOperationLog,
  createLoginLog,
  deleteOperationLog,
  deleteLoginLog,
  cleanOperationLog,
  cleanLoginLog,
  exportOperationLog,
  exportLoginLog,
};
