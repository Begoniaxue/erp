import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('开始清理现有数据...');

  await prisma.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS = 0;');

  await prisma.sys_login_log.deleteMany();
  await prisma.sys_operation_log.deleteMany();
  await prisma.sys_role_menu.deleteMany();
  await prisma.sys_user_role.deleteMany();
  await prisma.sys_employee_attachment.deleteMany();
  await prisma.sys_employee.deleteMany();
  await prisma.sys_user.deleteMany();
  await prisma.sys_role.deleteMany();
  await prisma.sys_menu.deleteMany();
  await prisma.sys_dept.deleteMany();
  await prisma.sys_position.deleteMany();

  await prisma.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS = 1;');

  console.log('清理完成，开始插入初始数据...');

  console.log('1. 插入角色数据...');
  const roles = await prisma.$transaction([
    prisma.sys_role.create({
      data: {
        role_name: '超级管理员',
        role_code: 'SUPER_ADMIN',
        role_sort: 1,
        data_scope: 1,
        remark: '拥有所有权限',
        create_by: 'system',
      },
    }),
    prisma.sys_role.create({
      data: {
        role_name: '管理员',
        role_code: 'ADMIN',
        role_sort: 2,
        data_scope: 2,
        remark: '拥有大部分权限',
        create_by: 'system',
      },
    }),
    prisma.sys_role.create({
      data: {
        role_name: '部门主管',
        role_code: 'DEPT_HEAD',
        role_sort: 3,
        data_scope: 3,
        remark: '部门管理权限',
        create_by: 'system',
      },
    }),
    prisma.sys_role.create({
      data: {
        role_name: '普通员工',
        role_code: 'STAFF',
        role_sort: 4,
        data_scope: 4,
        remark: '普通员工权限',
        create_by: 'system',
      },
    }),
    prisma.sys_role.create({
      data: {
        role_name: '只读账号',
        role_code: 'READ_ONLY',
        role_sort: 5,
        data_scope: 5,
        remark: '只读权限',
        create_by: 'system',
      },
    }),
  ]);
  console.log('角色数据插入完成，共', roles.length, '条');

  console.log('2. 插入菜单数据...');
  const menus = await prisma.$transaction([
    prisma.sys_menu.create({
      data: {
        parent_id: 0n,
        menu_name: '系统管理',
        menu_type: 1,
        path: '/system',
        component: 'Layout',
        icon: 'Setting',
        sort_order: 1,
        visible: 1,
        status: 1,
        remark: '系统管理目录',
        create_by: 'system',
      },
    }),
    prisma.sys_menu.create({
      data: {
        parent_id: 0n,
        menu_name: '系统监控',
        menu_type: 1,
        path: '/monitor',
        component: 'Layout',
        icon: 'Monitor',
        sort_order: 2,
        visible: 1,
        status: 1,
        remark: '系统监控目录',
        create_by: 'system',
      },
    }),
    prisma.sys_menu.create({
      data: {
        parent_id: 0n,
        menu_name: '系统工具',
        menu_type: 1,
        path: '/tool',
        component: 'Layout',
        icon: 'Tools',
        sort_order: 3,
        visible: 1,
        status: 1,
        remark: '系统工具目录',
        create_by: 'system',
      },
    }),
  ]);

  const systemMenuId = menus[0].id;
  const monitorMenuId = menus[1].id;

  const subMenus = await prisma.$transaction([
    prisma.sys_menu.create({
      data: {
        parent_id: systemMenuId,
        menu_name: '用户管理',
        menu_type: 2,
        path: 'user',
        component: 'system/user/index',
        icon: 'User',
        sort_order: 1,
        visible: 1,
        status: 1,
        perms: 'system:user:list',
        remark: '用户管理菜单',
        create_by: 'system',
      },
    }),
    prisma.sys_menu.create({
      data: {
        parent_id: systemMenuId,
        menu_name: '角色管理',
        menu_type: 2,
        path: 'role',
        component: 'system/role/index',
        icon: 'UserFilled',
        sort_order: 2,
        visible: 1,
        status: 1,
        perms: 'system:role:list',
        remark: '角色管理菜单',
        create_by: 'system',
      },
    }),
    prisma.sys_menu.create({
      data: {
        parent_id: systemMenuId,
        menu_name: '菜单管理',
        menu_type: 2,
        path: 'menu',
        component: 'system/menu/index',
        icon: 'Menu',
        sort_order: 3,
        visible: 1,
        status: 1,
        perms: 'system:menu:list',
        remark: '菜单管理菜单',
        create_by: 'system',
      },
    }),
    prisma.sys_menu.create({
      data: {
        parent_id: systemMenuId,
        menu_name: '部门管理',
        menu_type: 2,
        path: 'dept',
        component: 'system/dept/index',
        icon: 'OfficeBuilding',
        sort_order: 4,
        visible: 1,
        status: 1,
        perms: 'system:dept:list',
        remark: '部门管理菜单',
        create_by: 'system',
      },
    }),
    prisma.sys_menu.create({
      data: {
        parent_id: systemMenuId,
        menu_name: '岗位管理',
        menu_type: 2,
        path: 'post',
        component: 'system/post/index',
        icon: 'Postcard',
        sort_order: 5,
        visible: 1,
        status: 1,
        perms: 'system:post:list',
        remark: '岗位管理菜单',
        create_by: 'system',
      },
    }),
    prisma.sys_menu.create({
      data: {
        parent_id: systemMenuId,
        menu_name: '员工管理',
        menu_type: 2,
        path: 'employee',
        component: 'system/employee/index',
        icon: 'Avatar',
        sort_order: 6,
        visible: 1,
        status: 1,
        perms: 'system:employee:list',
        remark: '员工管理菜单',
        create_by: 'system',
      },
    }),
    prisma.sys_menu.create({
      data: {
        parent_id: monitorMenuId,
        menu_name: '操作日志',
        menu_type: 2,
        path: 'operationLog',
        component: 'monitor/operationLog/index',
        icon: 'Document',
        sort_order: 1,
        visible: 1,
        status: 1,
        perms: 'monitor:operationLog:list',
        remark: '操作日志菜单',
        create_by: 'system',
      },
    }),
    prisma.sys_menu.create({
      data: {
        parent_id: monitorMenuId,
        menu_name: '登录日志',
        menu_type: 2,
        path: 'loginLog',
        component: 'monitor/loginLog/index',
        icon: 'Tickets',
        sort_order: 2,
        visible: 1,
        status: 1,
        perms: 'monitor:loginLog:list',
        remark: '登录日志菜单',
        create_by: 'system',
      },
    }),
  ]);

  const userMenuId = subMenus[0].id;
  const roleMenuId = subMenus[1].id;
  const menuMenuId = subMenus[2].id;
  const deptMenuId = subMenus[3].id;
  const postMenuId = subMenus[4].id;
  const employeeMenuId = subMenus[5].id;
  const operationLogMenuId = subMenus[6].id;
  const loginLogMenuId = subMenus[7].id;

  const buttonMenus = await prisma.$transaction([
    prisma.sys_menu.create({
      data: {
        parent_id: userMenuId,
        menu_name: '用户查询',
        menu_type: 3,
        sort_order: 1,
        visible: 0,
        status: 1,
        perms: 'system:user:query',
        remark: '用户查询按钮',
        create_by: 'system',
      },
    }),
    prisma.sys_menu.create({
      data: {
        parent_id: userMenuId,
        menu_name: '用户新增',
        menu_type: 3,
        sort_order: 2,
        visible: 0,
        status: 1,
        perms: 'system:user:add',
        remark: '用户新增按钮',
        create_by: 'system',
      },
    }),
    prisma.sys_menu.create({
      data: {
        parent_id: userMenuId,
        menu_name: '用户修改',
        menu_type: 3,
        sort_order: 3,
        visible: 0,
        status: 1,
        perms: 'system:user:edit',
        remark: '用户修改按钮',
        create_by: 'system',
      },
    }),
    prisma.sys_menu.create({
      data: {
        parent_id: userMenuId,
        menu_name: '用户删除',
        menu_type: 3,
        sort_order: 4,
        visible: 0,
        status: 1,
        perms: 'system:user:remove',
        remark: '用户删除按钮',
        create_by: 'system',
      },
    }),
    prisma.sys_menu.create({
      data: {
        parent_id: roleMenuId,
        menu_name: '角色查询',
        menu_type: 3,
        sort_order: 1,
        visible: 0,
        status: 1,
        perms: 'system:role:query',
        remark: '角色查询按钮',
        create_by: 'system',
      },
    }),
    prisma.sys_menu.create({
      data: {
        parent_id: roleMenuId,
        menu_name: '角色新增',
        menu_type: 3,
        sort_order: 2,
        visible: 0,
        status: 1,
        perms: 'system:role:add',
        remark: '角色新增按钮',
        create_by: 'system',
      },
    }),
    prisma.sys_menu.create({
      data: {
        parent_id: roleMenuId,
        menu_name: '角色修改',
        menu_type: 3,
        sort_order: 3,
        visible: 0,
        status: 1,
        perms: 'system:role:edit',
        remark: '角色修改按钮',
        create_by: 'system',
      },
    }),
    prisma.sys_menu.create({
      data: {
        parent_id: roleMenuId,
        menu_name: '角色删除',
        menu_type: 3,
        sort_order: 4,
        visible: 0,
        status: 1,
        perms: 'system:role:remove',
        remark: '角色删除按钮',
        create_by: 'system',
      },
    }),
    prisma.sys_menu.create({
      data: {
        parent_id: menuMenuId,
        menu_name: '菜单查询',
        menu_type: 3,
        sort_order: 1,
        visible: 0,
        status: 1,
        perms: 'system:menu:query',
        remark: '菜单查询按钮',
        create_by: 'system',
      },
    }),
    prisma.sys_menu.create({
      data: {
        parent_id: menuMenuId,
        menu_name: '菜单新增',
        menu_type: 3,
        sort_order: 2,
        visible: 0,
        status: 1,
        perms: 'system:menu:add',
        remark: '菜单新增按钮',
        create_by: 'system',
      },
    }),
    prisma.sys_menu.create({
      data: {
        parent_id: menuMenuId,
        menu_name: '菜单修改',
        menu_type: 3,
        sort_order: 3,
        visible: 0,
        status: 1,
        perms: 'system:menu:edit',
        remark: '菜单修改按钮',
        create_by: 'system',
      },
    }),
    prisma.sys_menu.create({
      data: {
        parent_id: menuMenuId,
        menu_name: '菜单删除',
        menu_type: 3,
        sort_order: 4,
        visible: 0,
        status: 1,
        perms: 'system:menu:remove',
        remark: '菜单删除按钮',
        create_by: 'system',
      },
    }),
    prisma.sys_menu.create({
      data: {
        parent_id: deptMenuId,
        menu_name: '部门查询',
        menu_type: 3,
        sort_order: 1,
        visible: 0,
        status: 1,
        perms: 'system:dept:query',
        remark: '部门查询按钮',
        create_by: 'system',
      },
    }),
    prisma.sys_menu.create({
      data: {
        parent_id: deptMenuId,
        menu_name: '部门新增',
        menu_type: 3,
        sort_order: 2,
        visible: 0,
        status: 1,
        perms: 'system:dept:add',
        remark: '部门新增按钮',
        create_by: 'system',
      },
    }),
    prisma.sys_menu.create({
      data: {
        parent_id: deptMenuId,
        menu_name: '部门修改',
        menu_type: 3,
        sort_order: 3,
        visible: 0,
        status: 1,
        perms: 'system:dept:edit',
        remark: '部门修改按钮',
        create_by: 'system',
      },
    }),
    prisma.sys_menu.create({
      data: {
        parent_id: deptMenuId,
        menu_name: '部门删除',
        menu_type: 3,
        sort_order: 4,
        visible: 0,
        status: 1,
        perms: 'system:dept:remove',
        remark: '部门删除按钮',
        create_by: 'system',
      },
    }),
  ]);

  console.log('菜单数据插入完成，共', menus.length + subMenus.length + buttonMenus.length, '条');

  console.log('3. 插入部门数据...');
  const depts = await prisma.$transaction([
    prisma.sys_dept.create({
      data: {
        parent_id: 0n,
        dept_name: '总公司',
        dept_code: 'HEAD_OFFICE',
        dept_sort: 1,
        leader: '张三',
        phone: '13800138000',
        email: 'zhangsan@example.com',
        status: 1,
        remark: '总公司',
        create_by: 'system',
      },
    }),
  ]);

  const headOfficeId = depts[0].id;

  const subDepts = await prisma.$transaction([
    prisma.sys_dept.create({
      data: {
        parent_id: headOfficeId,
        dept_name: '技术部',
        dept_code: 'TECH_DEPT',
        dept_sort: 1,
        leader: '李四',
        phone: '13800138001',
        email: 'lisi@example.com',
        status: 1,
        remark: '技术部门',
        create_by: 'system',
      },
    }),
    prisma.sys_dept.create({
      data: {
        parent_id: headOfficeId,
        dept_name: '市场部',
        dept_code: 'MARKET_DEPT',
        dept_sort: 2,
        leader: '王五',
        phone: '13800138002',
        email: 'wangwu@example.com',
        status: 1,
        remark: '市场部门',
        create_by: 'system',
      },
    }),
    prisma.sys_dept.create({
      data: {
        parent_id: headOfficeId,
        dept_name: '人事部',
        dept_code: 'HR_DEPT',
        dept_sort: 3,
        leader: '赵六',
        phone: '13800138003',
        email: 'zhaoliu@example.com',
        status: 1,
        remark: '人事部门',
        create_by: 'system',
      },
    }),
    prisma.sys_dept.create({
      data: {
        parent_id: headOfficeId,
        dept_name: '财务部',
        dept_code: 'FINANCE_DEPT',
        dept_sort: 4,
        leader: '钱七',
        phone: '13800138004',
        email: 'qianqi@example.com',
        status: 1,
        remark: '财务部门',
        create_by: 'system',
      },
    }),
  ]);

  const techDeptId = subDepts[0].id;

  const leafDepts = await prisma.$transaction([
    prisma.sys_dept.create({
      data: {
        parent_id: techDeptId,
        dept_name: '前端组',
        dept_code: 'FRONTEND_GROUP',
        dept_sort: 1,
        leader: '孙八',
        phone: '13800138005',
        email: 'sunba@example.com',
        status: 1,
        remark: '前端开发组',
        create_by: 'system',
      },
    }),
    prisma.sys_dept.create({
      data: {
        parent_id: techDeptId,
        dept_name: '后端组',
        dept_code: 'BACKEND_GROUP',
        dept_sort: 2,
        leader: '周九',
        phone: '13800138006',
        email: 'zhoujiu@example.com',
        status: 1,
        remark: '后端开发组',
        create_by: 'system',
      },
    }),
  ]);

  console.log('部门数据插入完成，共', depts.length + subDepts.length + leafDepts.length, '条');

  console.log('4. 插入岗位数据...');
  const positions = await prisma.$transaction([
    prisma.sys_position.create({
      data: {
        position_name: '总经理',
        position_code: 'GM',
        position_sort: 1,
        status: 1,
        remark: '总经理岗位',
        create_by: 'system',
      },
    }),
    prisma.sys_position.create({
      data: {
        position_name: '技术总监',
        position_code: 'CTO',
        position_sort: 2,
        status: 1,
        remark: '技术总监岗位',
        create_by: 'system',
      },
    }),
    prisma.sys_position.create({
      data: {
        position_name: '产品经理',
        position_code: 'PM',
        position_sort: 3,
        status: 1,
        remark: '产品经理岗位',
        create_by: 'system',
      },
    }),
    prisma.sys_position.create({
      data: {
        position_name: '高级工程师',
        position_code: 'SENIOR_ENGINEER',
        position_sort: 4,
        status: 1,
        remark: '高级工程师岗位',
        create_by: 'system',
      },
    }),
    prisma.sys_position.create({
      data: {
        position_name: '中级工程师',
        position_code: 'MID_ENGINEER',
        position_sort: 5,
        status: 1,
        remark: '中级工程师岗位',
        create_by: 'system',
      },
    }),
    prisma.sys_position.create({
      data: {
        position_name: '初级工程师',
        position_code: 'JUNIOR_ENGINEER',
        position_sort: 6,
        status: 1,
        remark: '初级工程师岗位',
        create_by: 'system',
      },
    }),
    prisma.sys_position.create({
      data: {
        position_name: '实习生',
        position_code: 'INTERN',
        position_sort: 7,
        status: 1,
        remark: '实习生岗位',
        create_by: 'system',
      },
    }),
  ]);
  console.log('岗位数据插入完成，共', positions.length, '条');

  console.log('5. 插入超级管理员用户...');
  const hashedPassword = bcrypt.hashSync('admin123', 10);
  const superAdminRole = roles.find(r => r.role_code === 'SUPER_ADMIN')!;
  const frontendDept = leafDepts[0];
  const seniorEngineerPos = positions.find(p => p.position_code === 'SENIOR_ENGINEER')!;

  const adminUser = await prisma.sys_user.create({
    data: {
      username: 'admin',
      password: hashedPassword,
      nickname: '超级管理员',
      email: 'admin@example.com',
      phone: '13800138000',
      status: 1,
      dept_id: frontendDept.id,
      remark: '超级管理员账号',
      create_by: 'system',
    },
  });
  console.log('超级管理员用户插入完成');

  console.log('6. 插入用户角色关联...');
  await prisma.sys_user_role.create({
    data: {
      user_id: adminUser.id,
      role_id: superAdminRole.id,
    },
  });
  console.log('用户角色关联插入完成');

  console.log('7. 插入角色菜单关联（超级管理员拥有所有菜单权限）...');
  const allMenuIds = [
    ...menus.map(m => m.id),
    ...subMenus.map(m => m.id),
    ...buttonMenus.map(m => m.id),
  ];

  const roleMenus = allMenuIds.map(menuId => ({
    role_id: superAdminRole.id,
    menu_id: menuId,
  }));

  await prisma.sys_role_menu.createMany({
    data: roleMenus,
  });
  console.log('角色菜单关联插入完成，共', roleMenus.length, '条');

  console.log('\n========================================');
  console.log('所有初始数据插入完成！');
  console.log('========================================');
  console.log('超级管理员账号: admin / admin123');
  console.log('========================================');
}

main()
  .catch((e) => {
    console.error('数据初始化失败:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
