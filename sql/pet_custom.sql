-- ============================================================
-- 宠物服装定制系统 - 数据库初始化脚本
-- 数据库名: pet_custom
-- 端口: 3306
-- 编码: utf8mb4
-- ============================================================

CREATE DATABASE IF NOT EXISTS `pet_custom`
    DEFAULT CHARACTER SET utf8mb4
    DEFAULT COLLATE utf8mb4_unicode_ci;

USE `pet_custom`;

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ------------------------------------------------------------
-- 1. 用户表 user
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `user`;
CREATE TABLE `user` (
    `id`            BIGINT          NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `openid`        VARCHAR(100)    NOT NULL DEFAULT '' COMMENT '微信openid',
    `nickname`      VARCHAR(100)    NOT NULL DEFAULT '' COMMENT '昵称',
    `avatar`        VARCHAR(500)    NOT NULL DEFAULT '' COMMENT '头像URL',
    `phone`         VARCHAR(20)     NOT NULL DEFAULT '' COMMENT '手机号',
    `gender`        TINYINT         NOT NULL DEFAULT 0 COMMENT '性别 0未知 1男 2女',
    `is_admin`      TINYINT         NOT NULL DEFAULT 0 COMMENT '是否管理员 0否 1是',
    `username`      VARCHAR(50)     NOT NULL DEFAULT '' COMMENT '管理员账号',
    `password`      VARCHAR(100)    NOT NULL DEFAULT '' COMMENT '管理员密码',
    `status`        TINYINT         NOT NULL DEFAULT 1 COMMENT '状态 0禁用 1启用',
    `deleted`       TINYINT         NOT NULL DEFAULT 0 COMMENT '逻辑删除 0未删除 1已删除',
    `create_time`   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time`   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_openid` (`openid`),
    UNIQUE KEY `uk_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';

-- ------------------------------------------------------------
-- 2. 宠物档案表 pet
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `pet`;
CREATE TABLE `pet` (
    `id`            BIGINT          NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `user_id`       BIGINT          NOT NULL DEFAULT 0 COMMENT '所属用户ID',
    `name`          VARCHAR(50)     NOT NULL DEFAULT '' COMMENT '宠物名称',
    `type`          VARCHAR(30)     NOT NULL DEFAULT '' COMMENT '宠物类型 猫/狗/其他',
    `breed`         VARCHAR(50)     NOT NULL DEFAULT '' COMMENT '品种',
    `gender`        TINYINT         NOT NULL DEFAULT 0 COMMENT '性别 0未知 1公 2母',
    `birthday`      DATE            NULL COMMENT '出生日期',
    `weight`        DECIMAL(5,2)    NOT NULL DEFAULT 0.00 COMMENT '体重(kg)',
    `neck_size`     DECIMAL(5,1)    NOT NULL DEFAULT 0.0 COMMENT '颈围(cm)',
    `chest_size`    DECIMAL(5,1)    NOT NULL DEFAULT 0.0 COMMENT '胸围(cm)',
    `back_length`   DECIMAL(5,1)    NOT NULL DEFAULT 0.0 COMMENT '背长(cm)',
    `avatar`        VARCHAR(500)    NOT NULL DEFAULT '' COMMENT '宠物头像',
    `status`        TINYINT         NOT NULL DEFAULT 1 COMMENT '状态 0禁用 1启用',
    `deleted`       TINYINT         NOT NULL DEFAULT 0 COMMENT '逻辑删除 0未删除 1已删除',
    `create_time`   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time`   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    KEY `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='宠物档案表';

-- ------------------------------------------------------------
-- 3. 服装款式表 style
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `style`;
CREATE TABLE `style` (
    `id`            BIGINT          NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `name`          VARCHAR(100)    NOT NULL DEFAULT '' COMMENT '款式名称',
    `image`         VARCHAR(500)    NOT NULL DEFAULT '' COMMENT '款式图片',
    `outline_image` VARCHAR(500)    NOT NULL DEFAULT '' COMMENT '款式轮廓图(用于Canvas合成)',
    `price`         DECIMAL(10,2)   NOT NULL DEFAULT 0.00 COMMENT '基础价格',
    `category`      VARCHAR(30)     NOT NULL DEFAULT '' COMMENT '分类 卫衣/T恤/裙子/外套/配饰',
    `description`   VARCHAR(500)    NOT NULL DEFAULT '' COMMENT '描述',
    `sort`          INT             NOT NULL DEFAULT 0 COMMENT '排序',
    `status`        TINYINT         NOT NULL DEFAULT 1 COMMENT '状态 0下架 1上架',
    `deleted`       TINYINT         NOT NULL DEFAULT 0 COMMENT '逻辑删除 0未删除 1已删除',
    `create_time`   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time`   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    KEY `idx_category` (`category`),
    KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='服装款式表';

-- ------------------------------------------------------------
-- 4. 面料表 fabric
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `fabric`;
CREATE TABLE `fabric` (
    `id`            BIGINT          NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `name`          VARCHAR(100)    NOT NULL DEFAULT '' COMMENT '面料名称',
    `color`         VARCHAR(30)     NOT NULL DEFAULT '' COMMENT '颜色名称',
    `color_code`    VARCHAR(10)     NOT NULL DEFAULT '' COMMENT '颜色色值(如#FF5733)',
    `image`         VARCHAR(500)    NOT NULL DEFAULT '' COMMENT '面料图片',
    `extra_price`   DECIMAL(10,2)   NOT NULL DEFAULT 0.00 COMMENT '额外价格',
    `description`   VARCHAR(500)    NOT NULL DEFAULT '' COMMENT '描述',
    `sort`          INT             NOT NULL DEFAULT 0 COMMENT '排序',
    `status`        TINYINT         NOT NULL DEFAULT 1 COMMENT '状态 0下架 1上架',
    `deleted`       TINYINT         NOT NULL DEFAULT 0 COMMENT '逻辑删除 0未删除 1已删除',
    `create_time`   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time`   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='面料表';

-- ------------------------------------------------------------
-- 5. 图案素材表 pattern
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `pattern`;
CREATE TABLE `pattern` (
    `id`            BIGINT          NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `name`          VARCHAR(100)    NOT NULL DEFAULT '' COMMENT '图案名称',
    `image`         VARCHAR(500)    NOT NULL DEFAULT '' COMMENT '图案图片',
    `category`      VARCHAR(30)     NOT NULL DEFAULT '' COMMENT '分类 卡通/文字/节日/其他',
    `sort`          INT             NOT NULL DEFAULT 0 COMMENT '排序',
    `status`        TINYINT         NOT NULL DEFAULT 1 COMMENT '状态 0下架 1上架',
    `deleted`       TINYINT         NOT NULL DEFAULT 0 COMMENT '逻辑删除 0未删除 1已删除',
    `create_time`   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time`   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    KEY `idx_category` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='图案素材表';

-- ------------------------------------------------------------
-- 6. 购物车表 cart
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `cart`;
CREATE TABLE `cart` (
    `id`                BIGINT          NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `user_id`           BIGINT          NOT NULL DEFAULT 0 COMMENT '用户ID',
    `style_id`          BIGINT          NOT NULL DEFAULT 0 COMMENT '款式ID',
    `fabric_id`         BIGINT          NOT NULL DEFAULT 0 COMMENT '面料ID',
    `pattern_id`        BIGINT          NOT NULL DEFAULT 0 COMMENT '图案ID 0表示无图案',
    `custom_text`       VARCHAR(100)    NOT NULL DEFAULT '' COMMENT '自定义文字',
    `text_color`        VARCHAR(10)     NOT NULL DEFAULT '#000000' COMMENT '文字颜色',
    `text_position_x`   INT             NOT NULL DEFAULT 50 COMMENT '文字位置X(百分比)',
    `text_position_y`   INT             NOT NULL DEFAULT 50 COMMENT '文字位置Y(百分比)',
    `preview_image`     VARCHAR(500)    NOT NULL DEFAULT '' COMMENT '预览图',
    `quantity`          INT             NOT NULL DEFAULT 1 COMMENT '数量',
    `unit_price`        DECIMAL(10,2)   NOT NULL DEFAULT 0.00 COMMENT '单价',
    `total_price`       DECIMAL(10,2)   NOT NULL DEFAULT 0.00 COMMENT '总价',
    `deleted`           TINYINT         NOT NULL DEFAULT 0 COMMENT '逻辑删除 0未删除 1已删除',
    `create_time`       DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time`       DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    KEY `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='购物车表';

-- ------------------------------------------------------------
-- 7. 订单表 orders
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `orders`;
CREATE TABLE `orders` (
    `id`                BIGINT          NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `order_no`          VARCHAR(50)     NOT NULL DEFAULT '' COMMENT '订单编号',
    `user_id`           BIGINT          NOT NULL DEFAULT 0 COMMENT '用户ID',
    `pet_id`            BIGINT          NOT NULL DEFAULT 0 COMMENT '宠物ID',
    `total_amount`      DECIMAL(10,2)   NOT NULL DEFAULT 0.00 COMMENT '订单总金额',
    `pay_amount`        DECIMAL(10,2)   NOT NULL DEFAULT 0.00 COMMENT '实付金额',
    `pay_status`        TINYINT         NOT NULL DEFAULT 0 COMMENT '支付状态 0未支付 1已支付',
    `pay_time`          DATETIME        NULL COMMENT '支付时间',
    `order_status`      TINYINT         NOT NULL DEFAULT 0 COMMENT '订单状态 0待支付 1设计中 2生产中 3已发货 4已完成 5已取消',
    `receiver_name`     VARCHAR(50)     NOT NULL DEFAULT '' COMMENT '收货人姓名',
    `receiver_phone`    VARCHAR(20)     NOT NULL DEFAULT '' COMMENT '收货人电话',
    `receiver_address`  VARCHAR(500)    NOT NULL DEFAULT '' COMMENT '收货地址',
    `remark`            VARCHAR(500)    NOT NULL DEFAULT '' COMMENT '备注',
    `express_no`        VARCHAR(50)     NOT NULL DEFAULT '' COMMENT '快递单号',
    `deleted`           TINYINT         NOT NULL DEFAULT 0 COMMENT '逻辑删除 0未删除 1已删除',
    `create_time`       DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time`       DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_order_no` (`order_no`),
    KEY `idx_user_id` (`user_id`),
    KEY `idx_status` (`order_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='订单表';

-- ------------------------------------------------------------
-- 8. 订单明细表 order_item
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `order_item`;
CREATE TABLE `order_item` (
    `id`                BIGINT          NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `order_id`          BIGINT          NOT NULL DEFAULT 0 COMMENT '订单ID',
    `style_id`          BIGINT          NOT NULL DEFAULT 0 COMMENT '款式ID',
    `style_name`        VARCHAR(100)    NOT NULL DEFAULT '' COMMENT '款式名称',
    `style_image`       VARCHAR(500)    NOT NULL DEFAULT '' COMMENT '款式图片',
    `fabric_id`         BIGINT          NOT NULL DEFAULT 0 COMMENT '面料ID',
    `fabric_name`       VARCHAR(100)    NOT NULL DEFAULT '' COMMENT '面料名称',
    `pattern_id`        BIGINT          NOT NULL DEFAULT 0 COMMENT '图案ID',
    `pattern_image`     VARCHAR(500)    NOT NULL DEFAULT '' COMMENT '图案图片',
    `custom_text`       VARCHAR(100)    NOT NULL DEFAULT '' COMMENT '自定义文字',
    `text_color`        VARCHAR(10)     NOT NULL DEFAULT '' COMMENT '文字颜色',
    `preview_image`     VARCHAR(500)    NOT NULL DEFAULT '' COMMENT '预览图',
    `quantity`          INT             NOT NULL DEFAULT 1 COMMENT '数量',
    `unit_price`        DECIMAL(10,2)   NOT NULL DEFAULT 0.00 COMMENT '单价',
    `total_price`       DECIMAL(10,2)   NOT NULL DEFAULT 0.00 COMMENT '总价',
    `create_time`       DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    PRIMARY KEY (`id`),
    KEY `idx_order_id` (`order_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='订单明细表';

-- ------------------------------------------------------------
-- 9. 评价表 comment
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `comment`;
CREATE TABLE `comment` (
    `id`            BIGINT          NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `user_id`       BIGINT          NOT NULL DEFAULT 0 COMMENT '用户ID',
    `order_id`      BIGINT          NOT NULL DEFAULT 0 COMMENT '订单ID',
    `order_no`      VARCHAR(50)     NOT NULL DEFAULT '' COMMENT '订单编号',
    `rating`        TINYINT         NOT NULL DEFAULT 5 COMMENT '评分 1-5',
    `content`       VARCHAR(1000)   NOT NULL DEFAULT '' COMMENT '评价内容',
    `images`        VARCHAR(2000)   NOT NULL DEFAULT '' COMMENT '评价图片(多张逗号分隔)',
    `reply`         VARCHAR(1000)   NOT NULL DEFAULT '' COMMENT '商家回复',
    `status`        TINYINT         NOT NULL DEFAULT 1 COMMENT '状态 0隐藏 1显示',
    `deleted`       TINYINT         NOT NULL DEFAULT 0 COMMENT '逻辑删除 0未删除 1已删除',
    `create_time`   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time`   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    KEY `idx_user_id` (`user_id`),
    KEY `idx_order_id` (`order_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='评价表';

-- ============================================================
-- 插入测试数据
-- ============================================================

-- 默认管理员账号
INSERT INTO `user` (`id`, `openid`, `nickname`, `avatar`, `phone`, `gender`, `is_admin`, `username`, `password`, `status`, `deleted`, `create_time`, `update_time`) VALUES
(1, '', '系统管理员', '', '13800138000', 1, 1, 'admin', '123456', 1, 0, NOW(), NOW());

-- 款式数据
INSERT INTO `style` (`id`, `name`, `image`, `outline_image`, `price`, `category`, `description`, `sort`, `status`, `deleted`, `create_time`, `update_time`) VALUES
(1, '萌宠卫衣', '/uploads/style1.jpg', '/uploads/style1_outline.png', 59.00, '卫衣', '舒适保暖的宠物卫衣，适合秋冬穿着', 1, 1, 0, NOW(), NOW()),
(2, '卡通T恤', '/uploads/style2.jpg', '/uploads/style2_outline.png', 39.00, 'T恤', '轻薄透气的夏季T恤，印花可爱', 2, 1, 0, NOW(), NOW()),
(3, '公主裙', '/uploads/style3.jpg', '/uploads/style3_outline.png', 69.00, '裙子', '精致蕾丝公主裙，适合小型犬和猫咪', 3, 1, 0, NOW(), NOW()),
(4, '加厚外套', '/uploads/style4.jpg', '/uploads/style4_outline.png', 89.00, '外套', '防风加厚外套，户外出行必备', 4, 1, 0, NOW(), NOW()),
(5, '可爱背带裤', '/uploads/style5.jpg', '/uploads/style5_outline.png', 49.00, '配饰', '时尚背带裤，萌趣十足', 5, 1, 0, NOW(), NOW());

-- 面料数据
INSERT INTO `fabric` (`id`, `name`, `color`, `color_code`, `image`, `extra_price`, `description`, `sort`, `status`, `deleted`, `create_time`, `update_time`) VALUES
(1, '纯棉面料', '经典白', '#FFFFFF', '/uploads/fabric1.jpg', 0.00, '100%纯棉，亲肤透气', 1, 1, 0, NOW(), NOW()),
(2, '纯棉面料', '活力红', '#FF4444', '/uploads/fabric2.jpg', 0.00, '100%纯棉，亲肤透气', 2, 1, 0, NOW(), NOW()),
(3, '纯棉面料', '天空蓝', '#4488FF', '/uploads/fabric3.jpg', 0.00, '100%纯棉，亲肤透气', 3, 1, 0, NOW(), NOW()),
(4, '纯棉面料', '樱花粉', '#FF88CC', '/uploads/fabric4.jpg', 0.00, '100%纯棉，亲肤透气', 4, 1, 0, NOW(), NOW()),
(5, '珊瑚绒', '温暖黄', '#FFCC44', '/uploads/fabric5.jpg', 10.00, '柔软珊瑚绒，保暖舒适', 5, 1, 0, NOW(), NOW()),
(6, '牛仔布', '经典蓝', '#3366AA', '/uploads/fabric6.jpg', 15.00, '经典牛仔布料，耐磨有型', 6, 1, 0, NOW(), NOW()),
(7, '亚麻面料', '自然绿', '#66AA66', '/uploads/fabric7.jpg', 5.00, '天然亚麻，清凉透气', 7, 1, 0, NOW(), NOW()),
(8, '丝绸面料', '高贵紫', '#AA66CC', '/uploads/fabric8.jpg', 20.00, '光滑丝绸，质感高级', 8, 1, 0, NOW(), NOW());

-- 图案素材数据
INSERT INTO `pattern` (`id`, `name`, `image`, `category`, `sort`, `status`, `deleted`, `create_time`, `update_time`) VALUES
(1, '小星星', '/uploads/pattern1.png', '卡通', 1, 1, 0, NOW(), NOW()),
(2, '爱心', '/uploads/pattern2.png', '卡通', 2, 1, 0, NOW(), NOW()),
(3, '小骨头', '/uploads/pattern3.png', '卡通', 3, 1, 0, NOW(), NOW()),
(4, '爪印', '/uploads/pattern4.png', '卡通', 4, 1, 0, NOW(), NOW()),
(5, '皇冠', '/uploads/pattern5.png', '卡通', 5, 1, 0, NOW(), NOW()),
(6, '圣诞树', '/uploads/pattern6.png', '节日', 6, 1, 0, NOW(), NOW()),
(7, '南瓜灯', '/uploads/pattern7.png', '节日', 7, 1, 0, NOW(), NOW()),
(8, '生日快乐', '/uploads/pattern8.png', '文字', 8, 1, 0, NOW(), NOW());

SET FOREIGN_KEY_CHECKS = 1;
