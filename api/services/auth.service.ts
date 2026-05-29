import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import svgCaptcha from 'svg-captcha';
import { v4 as uuidv4 } from 'uuid';
import prisma from '../common/prisma.js';
import { get, set, del, redis } from '../common/redis.js';
import { BusinessException, UnauthorizedException, NotFoundException } from '../common/error.js';
import logger from '../common/logger.js';
import type {
  LoginResponse,
  UserInfo,
  MenuTreeItem,
  OnlineUserItem,
} from '../../shared/types/index.js';
import { StatusEnum, LogStatusEnum } from '../../shared/enums/index.js';

const JWT_SECRET = process.env.JWT_SECRET || 'erp-system-jwt-secret-key-2024';
const JWT_EXPIRES_IN = Number(process.env.JWT_EXPIRES_IN) || 86400;
const CAPTCHA_EXPIRES_IN = 120;

export const login = async (
  username: string,
  password: string,
  captcha?: string,
  uuid?: string,
  ip?: string,
  userAgent?: string
): Promise<LoginResponse> => {
  try {
    if (!username || !password) {
      await createLoginLog(username, LogStatusEnum.FAILURE, '用户名或密码不能为空', ip, userAgent);
      throw new BusinessException('用户名或密码不能为空');
    }

    if (captcha && uuid) {
      const captchaKey = `captcha:${uuid}`;
      const storedCaptcha = await get(captchaKey);
      if (!storedCaptcha || storedCaptcha.toLowerCase() !== captcha.toLowerCase()) {
        await createLoginLog(username, LogStatusEnum.FAILURE, '验证码错误', ip, userAgent);
        throw new BusinessException('验证码错误');
      }
      await del(captchaKey);
    }

    const user = await prisma.sys_user.findUnique({
      where: {
        username,
        deleted: 0,
      },
      include: {
        user_roles: {
          include: {
            role: true,
          },
        },
      },
    });

    if (!user) {
      await createLoginLog(username, LogStatusEnum.FAILURE, '用户不存在', ip, userAgent);
      throw new BusinessException('用户名或密码错误');
    }

    if (user.status !== StatusEnum.ENABLED) {
      await createLoginLog(username, LogStatusEnum.FAILURE, '账号已被禁用', ip, userAgent);
      throw new BusinessException('账号已被禁用，请联系管理员');
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      await createLoginLog(username, LogStatusEnum.FAILURE, '密码错误', ip, userAgent);
      throw new BusinessException('用户名或密码错误');
    }

    const tokenId = uuidv4();
    const token = jwt.sign(
      {
        userId: Number(user.id),
        username: user.username,
        tokenId,
      },
      JWT_SECRET,
      {
        expiresIn: JWT_EXPIRES_IN,
      }
    );

    const tokenKey = `token:${tokenId}`;
    await set(tokenKey, String(user.id), JWT_EXPIRES_IN);

    const userInfo = await getUserInfo(Number(user.id));
    const userKey = `user:${user.id}`;
    await set(userKey, JSON.stringify(userInfo), JWT_EXPIRES_IN);

    const onlineUser: OnlineUserItem = {
      tokenId,
      username: user.username,
      nickname: user.nickname || '',
      ip,
      loginTime: new Date().toISOString(),
      expireTime: new Date(Date.now() + JWT_EXPIRES_IN * 1000).toISOString(),
    };
    const onlineKey = `online:${tokenId}`;
    await set(onlineKey, JSON.stringify(onlineUser), JWT_EXPIRES_IN);

    await prisma.sys_user.update({
      where: { id: user.id },
      data: {
        last_login_ip: ip,
        last_login_at: new Date(),
        login_count: {
          increment: 1,
        },
      },
    });

    await createLoginLog(username, LogStatusEnum.SUCCESS, '登录成功', ip, userAgent, Number(user.id));

    return {
      token,
      tokenType: 'Bearer',
      expiresIn: JWT_EXPIRES_IN,
    };
  } catch (error) {
    if (error instanceof BusinessException) {
      throw error;
    }
    logger.error('登录失败:', error);
    throw new BusinessException('登录失败');
  }
};

export const logout = async (token: string): Promise<void> => {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { tokenId: string; userId: number };
    const tokenKey = `token:${decoded.tokenId}`;
    const userKey = `user:${decoded.userId}`;
    const onlineKey = `online:${decoded.tokenId}`;

    await Promise.all([del(tokenKey), del(userKey), del(onlineKey)]);
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      throw new UnauthorizedException('无效的Token');
    }
    logger.error('登出失败:', error);
    throw new BusinessException('登出失败');
  }
};

export const generateCaptcha = async (): Promise<{ uuid: string; img: string }> => {
  const captcha = svgCaptcha.create({
    size: 4,
    noise: 2,
    color: true,
    background: '#f0f0f0',
    width: 120,
    height: 40,
  });

  const uuid = uuidv4();
  const captchaKey = `captcha:${uuid}`;
  await set(captchaKey, captcha.text, CAPTCHA_EXPIRES_IN);

  const imgBase64 = `data:image/svg+xml;base64,${Buffer.from(captcha.data).toString('base64')}`;

  return {
    uuid,
    img: imgBase64,
  };
};

export const getUserInfo = async (userId: number): Promise<UserInfo> => {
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

  const roles = user.user_roles
    .filter((ur: any) => ur.role.status === StatusEnum.ENABLED && ur.role.deleted === 0)
    .map((ur: any) => ur.role.role_code);

  const permissions = new Set<string>();
  user.user_roles.forEach((ur: any) => {
    if (ur.role.status === StatusEnum.ENABLED && ur.role.deleted === 0) {
      ur.role.role_menus.forEach((rm: any) => {
        if (rm.menu.perms && rm.menu.status === StatusEnum.ENABLED && rm.menu.deleted === 0) {
          permissions.add(rm.menu.perms);
        }
      });
    }
  });

  return {
    id: Number(user.id),
    username: user.username,
    nickname: user.nickname || user.username,
    avatar: user.avatar || undefined,
    roles,
    permissions: Array.from(permissions),
  };
};

export const getUserMenus = async (userId: number): Promise<MenuTreeItem[]> => {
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

  const menuMap = new Map<number, any>();
  user.user_roles.forEach((ur: any) => {
    if (ur.role.status === StatusEnum.ENABLED && ur.role.deleted === 0) {
      ur.role.role_menus.forEach((rm: any) => {
        if (
          rm.menu.status === StatusEnum.ENABLED &&
          rm.menu.deleted === 0 &&
          rm.menu.menu_type !== 3
        ) {
          const menuId = Number(rm.menu.id);
          if (!menuMap.has(menuId)) {
            menuMap.set(menuId, {
              id: menuId,
              parentId: Number(rm.menu.parent_id),
              name: rm.menu.menu_name,
              type: rm.menu.menu_type,
              path: rm.menu.path || undefined,
              component: rm.menu.component || undefined,
              perms: rm.menu.perms || undefined,
              icon: rm.menu.icon || undefined,
              sort: rm.menu.sort_order,
              status: rm.menu.status,
              visible: rm.menu.visible,
              redirect: undefined,
              alwaysShow: undefined,
              keepAlive: rm.menu.is_cache,
              createTime: rm.menu.create_time.toISOString(),
              updateTime: rm.menu.update_time.toISOString(),
            });
          }
        }
      });
    }
  });

  const menus = Array.from(menuMap.values());
  return buildMenuTree(menus, 0);
};

const buildMenuTree = (menus: any[], parentId: number): MenuTreeItem[] => {
  return menus
    .filter((menu) => menu.parentId === parentId)
    .sort((a, b) => a.sort - b.sort)
    .map((menu) => ({
      ...menu,
      children: buildMenuTree(menus, menu.id),
    }));
};

export const resetPassword = async (
  userId: number,
  oldPassword: string,
  newPassword: string
): Promise<void> => {
  const user = await prisma.sys_user.findUnique({
    where: {
      id: BigInt(userId),
      deleted: 0,
    },
  });

  if (!user) {
    throw new NotFoundException('用户不存在');
  }

  const isValidPassword = await bcrypt.compare(oldPassword, user.password);
  if (!isValidPassword) {
    throw new BusinessException('原密码错误');
  }

  if (newPassword.length < 6) {
    throw new BusinessException('新密码长度不能少于6位');
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);
  await prisma.sys_user.update({
    where: { id: BigInt(userId) },
    data: { password: hashedPassword },
  });
};

export const heartbeat = async (token: string): Promise<void> => {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { tokenId: string; userId: number };
    const tokenKey = `token:${decoded.tokenId}`;
    const userKey = `user:${decoded.userId}`;
    const onlineKey = `online:${decoded.tokenId}`;

    const [tokenExists, userExists] = await Promise.all([get(tokenKey), get(userKey)]);

    if (!tokenExists || !userExists) {
      throw new UnauthorizedException('Token已失效，请重新登录');
    }

    await Promise.all([
      redis.expire(tokenKey, JWT_EXPIRES_IN),
      redis.expire(userKey, JWT_EXPIRES_IN),
      redis.expire(onlineKey, JWT_EXPIRES_IN),
    ]);
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      throw new UnauthorizedException('无效的Token');
    }
    if (error instanceof jwt.TokenExpiredError) {
      throw new UnauthorizedException('Token已过期，请重新登录');
    }
    throw error;
  }
};

export const getOnlineUsers = async (): Promise<OnlineUserItem[]> => {
  const keys = await redis.keys('online:*');
  const users: OnlineUserItem[] = [];

  for (const key of keys) {
    const userStr = await get(key);
    if (userStr) {
      users.push(JSON.parse(userStr));
    }
  }

  return users.sort(
    (a, b) => new Date(b.loginTime || 0).getTime() - new Date(a.loginTime || 0).getTime()
  );
};

export const forceLogout = async (tokenId: string): Promise<void> => {
  const onlineKey = `online:${tokenId}`;
  const tokenKey = `token:${tokenId}`;

  const onlineUserStr = await get(onlineKey);
  if (!onlineUserStr) {
    throw new NotFoundException('在线用户不存在');
  }

  const onlineUser = JSON.parse(onlineUserStr) as OnlineUserItem;
  const user = await prisma.sys_user.findUnique({
    where: { username: onlineUser.username, deleted: 0 },
  });

  await Promise.all([del(tokenKey), del(onlineKey)]);

  if (user) {
    const userKey = `user:${user.id}`;
    await del(userKey);
  }
};

const createLoginLog = async (
  username: string,
  status: number,
  msg: string,
  ip?: string,
  userAgent?: string,
  userId?: number
): Promise<void> => {
  setImmediate(async () => {
    try {
      let os = '';
      let browser = '';

      if (userAgent) {
        if (userAgent.includes('Windows')) os = 'Windows';
        else if (userAgent.includes('Mac')) os = 'MacOS';
        else if (userAgent.includes('Linux')) os = 'Linux';
        else if (userAgent.includes('Android')) os = 'Android';
        else if (userAgent.includes('iOS')) os = 'iOS';

        if (userAgent.includes('Chrome')) browser = 'Chrome';
        else if (userAgent.includes('Firefox')) browser = 'Firefox';
        else if (userAgent.includes('Safari')) browser = 'Safari';
        else if (userAgent.includes('Edge')) browser = 'Edge';
      }

      await prisma.sys_login_log.create({
        data: {
          user_id: userId ? BigInt(userId) : null,
          login_name: username,
          login_ip: ip,
          browser,
          os,
          status,
          msg,
          login_time: new Date(),
        },
      });
    } catch (error) {
      logger.error('记录登录日志失败:', error);
    }
  });
};

export default {
  login,
  logout,
  generateCaptcha,
  getUserInfo,
  getUserMenus,
  resetPassword,
  heartbeat,
  getOnlineUsers,
  forceLogout,
};
