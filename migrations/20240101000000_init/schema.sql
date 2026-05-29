-- CreateTable
CREATE TABLE `sys_user` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `username` VARCHAR(50) NOT NULL,
    `password` VARCHAR(255) NOT NULL,
    `nickname` VARCHAR(50) NULL,
    `email` VARCHAR(100) NULL,
    `phone` VARCHAR(20) NULL,
    `avatar` VARCHAR(255) NULL,
    `status` INT NOT NULL DEFAULT 1,
    `dept_id` BIGINT NULL,
    `position_id` BIGINT NULL,
    `employee_id` BIGINT NULL,
    `last_login_ip` VARCHAR(50) NULL,
    `last_login_at` DATETIME(3) NULL,
    `login_count` INT NOT NULL DEFAULT 0,
    `remark` VARCHAR(500) NULL,
    `create_by` VARCHAR(50) NULL,
    `create_time` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `update_by` VARCHAR(50) NULL,
    `update_time` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deleted` INT NOT NULL DEFAULT 0,

    INDEX `idx_username`(`username`),
    INDEX `idx_dept_id`(`dept_id`),
    INDEX `idx_status`(`status`),
    INDEX `idx_deleted`(`deleted`),
    UNIQUE INDEX `sys_user_username_key`(`username`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sys_role` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `role_name` VARCHAR(50) NOT NULL,
    `role_code` VARCHAR(50) NOT NULL,
    `role_sort` INT NOT NULL DEFAULT 0,
    `status` INT NOT NULL DEFAULT 1,
    `data_scope` INT NOT NULL DEFAULT 1,
    `remark` VARCHAR(500) NULL,
    `create_by` VARCHAR(50) NULL,
    `create_time` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `update_by` VARCHAR(50) NULL,
    `update_time` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deleted` INT NOT NULL DEFAULT 0,

    INDEX `idx_role_code`(`role_code`),
    INDEX `idx_status`(`status`),
    INDEX `idx_deleted`(`deleted`),
    UNIQUE INDEX `sys_role_role_code_key`(`role_code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sys_menu` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `parent_id` BIGINT NOT NULL DEFAULT 0,
    `menu_name` VARCHAR(50) NOT NULL,
    `menu_type` INT NOT NULL DEFAULT 1,
    `path` VARCHAR(200) NULL,
    `component` VARCHAR(255) NULL,
    `perms` VARCHAR(100) NULL,
    `icon` VARCHAR(100) NULL,
    `sort_order` INT NOT NULL DEFAULT 0,
    `visible` INT NOT NULL DEFAULT 1,
    `status` INT NOT NULL DEFAULT 1,
    `is_frame` INT NOT NULL DEFAULT 0,
    `is_cache` INT NOT NULL DEFAULT 0,
    `remark` VARCHAR(500) NULL,
    `create_by` VARCHAR(50) NULL,
    `create_time` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `update_by` VARCHAR(50) NULL,
    `update_time` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deleted` INT NOT NULL DEFAULT 0,

    INDEX `idx_parent_id`(`parent_id`),
    INDEX `idx_menu_type`(`menu_type`),
    INDEX `idx_visible`(`visible`),
    INDEX `idx_status`(`status`),
    INDEX `idx_deleted`(`deleted`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sys_dept` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `parent_id` BIGINT NOT NULL DEFAULT 0,
    `dept_name` VARCHAR(50) NOT NULL,
    `dept_code` VARCHAR(50) NOT NULL,
    `dept_sort` INT NOT NULL DEFAULT 0,
    `leader` VARCHAR(50) NULL,
    `phone` VARCHAR(20) NULL,
    `email` VARCHAR(100) NULL,
    `status` INT NOT NULL DEFAULT 1,
    `remark` VARCHAR(500) NULL,
    `create_by` VARCHAR(50) NULL,
    `create_time` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `update_by` VARCHAR(50) NULL,
    `update_time` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deleted` INT NOT NULL DEFAULT 0,

    INDEX `idx_parent_id`(`parent_id`),
    INDEX `idx_dept_code`(`dept_code`),
    INDEX `idx_status`(`status`),
    INDEX `idx_deleted`(`deleted`),
    UNIQUE INDEX `sys_dept_dept_code_key`(`dept_code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sys_position` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `position_name` VARCHAR(50) NOT NULL,
    `position_code` VARCHAR(50) NOT NULL,
    `position_sort` INT NOT NULL DEFAULT 0,
    `status` INT NOT NULL DEFAULT 1,
    `remark` VARCHAR(500) NULL,
    `create_by` VARCHAR(50) NULL,
    `create_time` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `update_by` VARCHAR(50) NULL,
    `update_time` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deleted` INT NOT NULL DEFAULT 0,

    INDEX `idx_position_code`(`position_code`),
    INDEX `idx_status`(`status`),
    INDEX `idx_deleted`(`deleted`),
    UNIQUE INDEX `sys_position_position_code_key`(`position_code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sys_employee` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `employee_no` VARCHAR(50) NOT NULL,
    `employee_name` VARCHAR(50) NOT NULL,
    `gender` INT NOT NULL DEFAULT 1,
    `birthday` DATETIME(3) NULL,
    `id_card` VARCHAR(18) NULL,
    `phone` VARCHAR(20) NULL,
    `email` VARCHAR(100) NULL,
    `dept_id` BIGINT NULL,
    `position_id` BIGINT NULL,
    `entry_date` DATETIME(3) NULL,
    `regular_date` DATETIME(3) NULL,
    `leave_date` DATETIME(3) NULL,
    `work_status` INT NOT NULL DEFAULT 1,
    `employee_status` INT NOT NULL DEFAULT 1,
    `address` VARCHAR(500) NULL,
    `emergency_name` VARCHAR(50) NULL,
    `emergency_phone` VARCHAR(20) NULL,
    `bank_name` VARCHAR(100) NULL,
    `bank_account` VARCHAR(50) NULL,
    `social_security_no` VARCHAR(50) NULL,
    `housing_fund_no` VARCHAR(50) NULL,
    `remark` VARCHAR(500) NULL,
    `create_by` VARCHAR(50) NULL,
    `create_time` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `update_by` VARCHAR(50) NULL,
    `update_time` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deleted` INT NOT NULL DEFAULT 0,

    INDEX `idx_employee_no`(`employee_no`),
    INDEX `idx_dept_id`(`dept_id`),
    INDEX `idx_position_id`(`position_id`),
    INDEX `idx_work_status`(`work_status`),
    INDEX `idx_deleted`(`deleted`),
    UNIQUE INDEX `sys_employee_employee_no_key`(`employee_no`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sys_employee_attachment` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `employee_id` BIGINT NOT NULL,
    `file_name` VARCHAR(255) NOT NULL,
    `file_path` VARCHAR(500) NOT NULL,
    `file_size` BIGINT NULL,
    `file_type` VARCHAR(50) NULL,
    `attach_type` VARCHAR(50) NULL,
    `remark` VARCHAR(500) NULL,
    `create_by` VARCHAR(50) NULL,
    `create_time` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `update_by` VARCHAR(50) NULL,
    `update_time` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deleted` INT NOT NULL DEFAULT 0,

    INDEX `idx_employee_id`(`employee_id`),
    INDEX `idx_deleted`(`deleted`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sys_user_role` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `user_id` BIGINT NOT NULL,
    `role_id` BIGINT NOT NULL,

    INDEX `idx_user_id`(`user_id`),
    INDEX `idx_role_id`(`role_id`),
    UNIQUE INDEX `uk_user_role`(`user_id`, `role_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sys_role_menu` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `role_id` BIGINT NOT NULL,
    `menu_id` BIGINT NOT NULL,

    INDEX `idx_role_id`(`role_id`),
    INDEX `idx_menu_id`(`menu_id`),
    UNIQUE INDEX `uk_role_menu`(`role_id`, `menu_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sys_operation_log` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `title` VARCHAR(50) NULL,
    `business_type` INT NOT NULL DEFAULT 0,
    `method` VARCHAR(10) NULL,
    `request_method` VARCHAR(10) NULL,
    `operator_type` INT NOT NULL DEFAULT 0,
    `oper_name` VARCHAR(50) NULL,
    `dept_name` VARCHAR(50) NULL,
    `oper_url` VARCHAR(255) NULL,
    `oper_ip` VARCHAR(128) NULL,
    `oper_location` VARCHAR(255) NULL,
    `oper_param` TEXT NULL,
    `json_result` TEXT NULL,
    `status` INT NOT NULL DEFAULT 0,
    `error_msg` TEXT NULL,
    `oper_time` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `cost_time` BIGINT NOT NULL DEFAULT 0,

    INDEX `idx_title`(`title`),
    INDEX `idx_business_type`(`business_type`),
    INDEX `idx_oper_name`(`oper_name`),
    INDEX `idx_oper_time`(`oper_time`),
    INDEX `idx_status`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sys_login_log` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `user_id` BIGINT NULL,
    `login_name` VARCHAR(50) NULL,
    `login_ip` VARCHAR(128) NULL,
    `login_location` VARCHAR(255) NULL,
    `browser` VARCHAR(50) NULL,
    `os` VARCHAR(50) NULL,
    `status` INT NOT NULL DEFAULT 0,
    `msg` VARCHAR(255) NULL,
    `login_time` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `idx_user_id`(`user_id`),
    INDEX `idx_login_name`(`login_name`),
    INDEX `idx_login_time`(`login_time`),
    INDEX `idx_status`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `sys_user` ADD CONSTRAINT `sys_user_dept_id_fkey` FOREIGN KEY (`dept_id`) REFERENCES `sys_dept`(`id`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `sys_user` ADD CONSTRAINT `sys_user_position_id_fkey` FOREIGN KEY (`position_id`) REFERENCES `sys_position`(`id`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `sys_user` ADD CONSTRAINT `sys_user_employee_id_fkey` FOREIGN KEY (`employee_id`) REFERENCES `sys_employee`(`id`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `sys_menu` ADD CONSTRAINT `sys_menu_parent_id_fkey` FOREIGN KEY (`parent_id`) REFERENCES `sys_menu`(`id`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `sys_dept` ADD CONSTRAINT `sys_dept_parent_id_fkey` FOREIGN KEY (`parent_id`) REFERENCES `sys_dept`(`id`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `sys_employee` ADD CONSTRAINT `sys_employee_dept_id_fkey` FOREIGN KEY (`dept_id`) REFERENCES `sys_dept`(`id`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `sys_employee` ADD CONSTRAINT `sys_employee_position_id_fkey` FOREIGN KEY (`position_id`) REFERENCES `sys_position`(`id`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `sys_employee_attachment` ADD CONSTRAINT `sys_employee_attachment_employee_id_fkey` FOREIGN KEY (`employee_id`) REFERENCES `sys_employee`(`id`) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `sys_user_role` ADD CONSTRAINT `sys_user_role_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `sys_user`(`id`) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `sys_user_role` ADD CONSTRAINT `sys_user_role_role_id_fkey` FOREIGN KEY (`role_id`) REFERENCES `sys_role`(`id`) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `sys_role_menu` ADD CONSTRAINT `sys_role_menu_role_id_fkey` FOREIGN KEY (`role_id`) REFERENCES `sys_role`(`id`) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `sys_role_menu` ADD CONSTRAINT `sys_role_menu_menu_id_fkey` FOREIGN KEY (`menu_id`) REFERENCES `sys_menu`(`id`) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `sys_login_log` ADD CONSTRAINT `sys_login_log_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `sys_user`(`id`) ON DELETE SET NULL ON UPDATE NO ACTION;

-- Initialize Data: Roles
INSERT INTO `sys_role` (`id`, `role_name`, `role_code`, `role_sort`, `status`, `data_scope`, `remark`, `create_by`) VALUES
(1, '超级管理员', 'SUPER_ADMIN', 1, 1, 1, '拥有所有权限', 'system'),
(2, '管理员', 'ADMIN', 2, 1, 2, '拥有大部分权限', 'system'),
(3, '部门主管', 'DEPT_HEAD', 3, 1, 3, '部门管理权限', 'system'),
(4, '普通员工', 'STAFF', 4, 1, 4, '普通员工权限', 'system'),
(5, '只读账号', 'READ_ONLY', 5, 1, 5, '只读权限', 'system');

-- Initialize Data: Menus (3 top-level)
INSERT INTO `sys_menu` (`id`, `parent_id`, `menu_name`, `menu_type`, `path`, `component`, `perms`, `icon`, `sort_order`, `visible`, `status`, `is_frame`, `is_cache`, `remark`, `create_by`) VALUES
(1, 0, '系统管理', 1, '/system', 'Layout', NULL, 'Setting', 1, 1, 1, 0, 0, '系统管理目录', 'system'),
(2, 0, '系统监控', 1, '/monitor', 'Layout', NULL, 'Monitor', 2, 1, 1, 0, 0, '系统监控目录', 'system'),
(3, 0, '系统工具', 1, '/tool', 'Layout', NULL, 'Tools', 3, 1, 1, 0, 0, '系统工具目录', 'system');

-- Initialize Data: Sub Menus (8)
INSERT INTO `sys_menu` (`id`, `parent_id`, `menu_name`, `menu_type`, `path`, `component`, `perms`, `icon`, `sort_order`, `visible`, `status`, `is_frame`, `is_cache`, `remark`, `create_by`) VALUES
(4, 1, '用户管理', 2, 'user', 'system/user/index', 'system:user:list', 'User', 1, 1, 1, 0, 0, '用户管理菜单', 'system'),
(5, 1, '角色管理', 2, 'role', 'system/role/index', 'system:role:list', 'UserFilled', 2, 1, 1, 0, 0, '角色管理菜单', 'system'),
(6, 1, '菜单管理', 2, 'menu', 'system/menu/index', 'system:menu:list', 'Menu', 3, 1, 1, 0, 0, '菜单管理菜单', 'system'),
(7, 1, '部门管理', 2, 'dept', 'system/dept/index', 'system:dept:list', 'OfficeBuilding', 4, 1, 1, 0, 0, '部门管理菜单', 'system'),
(8, 1, '岗位管理', 2, 'post', 'system/post/index', 'system:post:list', 'Postcard', 5, 1, 1, 0, 0, '岗位管理菜单', 'system'),
(9, 1, '员工管理', 2, 'employee', 'system/employee/index', 'system:employee:list', 'Avatar', 6, 1, 1, 0, 0, '员工管理菜单', 'system'),
(10, 2, '操作日志', 2, 'operationLog', 'monitor/operationLog/index', 'monitor:operationLog:list', 'Document', 1, 1, 1, 0, 0, '操作日志菜单', 'system'),
(11, 2, '登录日志', 2, 'loginLog', 'monitor/loginLog/index', 'monitor:loginLog:list', 'Tickets', 2, 1, 1, 0, 0, '登录日志菜单', 'system');

-- Initialize Data: Button Menus (16)
INSERT INTO `sys_menu` (`id`, `parent_id`, `menu_name`, `menu_type`, `perms`, `sort_order`, `visible`, `status`, `remark`, `create_by`) VALUES
(12, 4, '用户查询', 3, 'system:user:query', 1, 0, 1, '用户查询按钮', 'system'),
(13, 4, '用户新增', 3, 'system:user:add', 2, 0, 1, '用户新增按钮', 'system'),
(14, 4, '用户修改', 3, 'system:user:edit', 3, 0, 1, '用户修改按钮', 'system'),
(15, 4, '用户删除', 3, 'system:user:remove', 4, 0, 1, '用户删除按钮', 'system'),
(16, 5, '角色查询', 3, 'system:role:query', 1, 0, 1, '角色查询按钮', 'system'),
(17, 5, '角色新增', 3, 'system:role:add', 2, 0, 1, '角色新增按钮', 'system'),
(18, 5, '角色修改', 3, 'system:role:edit', 3, 0, 1, '角色修改按钮', 'system'),
(19, 5, '角色删除', 3, 'system:role:remove', 4, 0, 1, '角色删除按钮', 'system'),
(20, 6, '菜单查询', 3, 'system:menu:query', 1, 0, 1, '菜单查询按钮', 'system'),
(21, 6, '菜单新增', 3, 'system:menu:add', 2, 0, 1, '菜单新增按钮', 'system'),
(22, 6, '菜单修改', 3, 'system:menu:edit', 3, 0, 1, '菜单修改按钮', 'system'),
(23, 6, '菜单删除', 3, 'system:menu:remove', 4, 0, 1, '菜单删除按钮', 'system'),
(24, 7, '部门查询', 3, 'system:dept:query', 1, 0, 1, '部门查询按钮', 'system'),
(25, 7, '部门新增', 3, 'system:dept:add', 2, 0, 1, '部门新增按钮', 'system'),
(26, 7, '部门修改', 3, 'system:dept:edit', 3, 0, 1, '部门修改按钮', 'system'),
(27, 7, '部门删除', 3, 'system:dept:remove', 4, 0, 1, '部门删除按钮', 'system');

-- Initialize Data: Departments (7, tree structure)
INSERT INTO `sys_dept` (`id`, `parent_id`, `dept_name`, `dept_code`, `dept_sort`, `leader`, `phone`, `email`, `status`, `remark`, `create_by`) VALUES
(1, 0, '总公司', 'HEAD_OFFICE', 1, '张三', '13800138000', 'zhangsan@example.com', 1, '总公司', 'system'),
(2, 1, '技术部', 'TECH_DEPT', 1, '李四', '13800138001', 'lisi@example.com', 1, '技术部门', 'system'),
(3, 1, '市场部', 'MARKET_DEPT', 2, '王五', '13800138002', 'wangwu@example.com', 1, '市场部门', 'system'),
(4, 1, '人事部', 'HR_DEPT', 3, '赵六', '13800138003', 'zhaoliu@example.com', 1, '人事部门', 'system'),
(5, 1, '财务部', 'FINANCE_DEPT', 4, '钱七', '13800138004', 'qianqi@example.com', 1, '财务部门', 'system'),
(6, 2, '前端组', 'FRONTEND_GROUP', 1, '孙八', '13800138005', 'sunba@example.com', 1, '前端开发组', 'system'),
(7, 2, '后端组', 'BACKEND_GROUP', 2, '周九', '13800138006', 'zhoujiu@example.com', 1, '后端开发组', 'system');

-- Initialize Data: Positions (7)
INSERT INTO `sys_position` (`id`, `position_name`, `position_code`, `position_sort`, `status`, `remark`, `create_by`) VALUES
(1, '总经理', 'GM', 1, 1, '总经理岗位', 'system'),
(2, '技术总监', 'CTO', 2, 1, '技术总监岗位', 'system'),
(3, '产品经理', 'PM', 3, 1, '产品经理岗位', 'system'),
(4, '高级工程师', 'SENIOR_ENGINEER', 4, 1, '高级工程师岗位', 'system'),
(5, '中级工程师', 'MID_ENGINEER', 5, 1, '中级工程师岗位', 'system'),
(6, '初级工程师', 'JUNIOR_ENGINEER', 6, 1, '初级工程师岗位', 'system'),
(7, '实习生', 'INTERN', 7, 1, '实习生岗位', 'system');

-- Initialize Data: Super Admin User (password: admin123, bcrypt hash)
INSERT INTO `sys_user` (`id`, `username`, `password`, `nickname`, `email`, `phone`, `status`, `dept_id`, `position_id`, `remark`, `create_by`) VALUES
(1, 'admin', '$2a$10$7JB720yubVSZvUI0rEqK/.VqGOZTH.ulu33dHOiBE8ByOhJIrdAu2', '超级管理员', 'admin@example.com', '13800138000', 1, 6, 4, '超级管理员账号', 'system');

-- Initialize Data: User Role Relation
INSERT INTO `sys_user_role` (`id`, `user_id`, `role_id`) VALUES
(1, 1, 1);

-- Initialize Data: Role Menu Relation (Super Admin has all menus)
INSERT INTO `sys_role_menu` (`id`, `role_id`, `menu_id`) VALUES
(1, 1, 1),
(2, 1, 2),
(3, 1, 3),
(4, 1, 4),
(5, 1, 5),
(6, 1, 6),
(7, 1, 7),
(8, 1, 8),
(9, 1, 9),
(10, 1, 10),
(11, 1, 11),
(12, 1, 12),
(13, 1, 13),
(14, 1, 14),
(15, 1, 15),
(16, 1, 16),
(17, 1, 17),
(18, 1, 18),
(19, 1, 19),
(20, 1, 20),
(21, 1, 21),
(22, 1, 22),
(23, 1, 23),
(24, 1, 24),
(25, 1, 25),
(26, 1, 26),
(27, 1, 27);
