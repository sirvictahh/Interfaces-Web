SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;
CREATE DATABASE IF NOT EXISTS `pc_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `pc_db`;

-- Temporarily change SQL mode to allow 0 in AUTO_INCREMENT field
SET @@SESSION.sql_mode = 'NO_ENGINE_SUBSTITUTION,NO_AUTO_VALUE_ON_ZERO';

-- ----------------------------
-- Table structure for menu
-- ----------------------------
DROP TABLE IF EXISTS `menu`;
CREATE TABLE `menu` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `path` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `icon` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `isActive` tinyint NOT NULL DEFAULT '1',
  `sort` int NOT NULL DEFAULT '0',
  `component` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `type` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `parentId` int DEFAULT NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  `mpath` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT '',
  PRIMARY KEY (`id`),
  KEY `FK_23ac1b81a7bfb85b14e86bd23a5` (`parentId`),
  CONSTRAINT `FK_23ac1b81a7bfb85b14e86bd23a5` FOREIGN KEY (`parentId`) REFERENCES `menu` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of menu
-- ----------------------------
BEGIN;
INSERT INTO `menu` (`id`, `name`, `path`, `icon`, `isActive`, `sort`, `component`, `type`, `parentId`, `createdAt`, `updatedAt`, `mpath`) VALUES (1, 'Gestão do Sistema', '/system', NULL, 1, 1, NULL, 'menu', NULL, '2025-01-15 23:45:30.624968', '2025-01-16 11:40:25.000000', '1.1.1.1.1.1.');
INSERT INTO `menu` (`id`, `name`, `path`, `icon`, `isActive`, `sort`, `component`, `type`, `parentId`, `createdAt`, `updatedAt`, `mpath`) VALUES (2, 'Gestão de Menus', '/system/menu', NULL, 1, 1, NULL, 'menu', 1, '2025-01-15 23:45:45.621875', '2025-01-16 11:40:25.000000', '1.1.1.1.1.1.2.');
INSERT INTO `menu` (`id`, `name`, `path`, `icon`, `isActive`, `sort`, `component`, `type`, `parentId`, `createdAt`, `updatedAt`, `mpath`) VALUES (3, 'Gestão de Utilizadores', '/system/user', NULL, 1, 1, NULL, 'menu', 1, '2025-01-16 11:12:30.867781', '2025-01-16 11:40:25.000000', '1.1.1.1.1.1.3.');
INSERT INTO `menu` (`id`, `name`, `path`, `icon`, `isActive`, `sort`, `component`, `type`, `parentId`, `createdAt`, `updatedAt`, `mpath`) VALUES (4, 'Gestão de Papéis', '/system/role', NULL, 1, 1, NULL, 'menu', 1, '2025-01-16 11:13:03.586940', '2025-01-16 11:40:25.000000', '1.1.1.1.1.1.4.');
COMMIT;

-- ----------------------------
-- Table structure for role
-- ----------------------------
DROP TABLE IF EXISTS `role`;
CREATE TABLE `role` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `code` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `isActive` tinyint NOT NULL DEFAULT '1',
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `IDX_ae4578dcaed5adff96595e6166` (`name`),
  UNIQUE KEY `IDX_role_code` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of role
-- ----------------------------
BEGIN;
INSERT INTO `role` (`id`, `name`, `code`, `description`, `isActive`, `createdAt`, `updatedAt`) VALUES (1, 'Administrador', 'admin', 'Principal gestor da aplicação.', 1, '2025-01-15 23:45:13.018122', '2025-01-15 23:45:13.018122');
INSERT INTO `role` (`id`, `name`, `code`, `description`, `isActive`, `createdAt`, `updatedAt`) VALUES (2, 'Utilizador Normal', 'user', 'Utilizador com permissões básicas.', 1, '2025-08-29 14:00:00.000000', '2025-08-29 14:00:00.000000');
COMMIT;

-- ----------------------------
-- Table structure for menu_roles
-- ----------------------------
DROP TABLE IF EXISTS `menu_roles`;
CREATE TABLE `menu_roles` (
  `menuId` int NOT NULL,
  `roleId` int NOT NULL,
  PRIMARY KEY (`menuId`,`roleId`),
  KEY `IDX_885bba5cff8a2142f673322ae4` (`menuId`),
  KEY `IDX_282b3750d4e79136e57f7c9e0c` (`roleId`),
  CONSTRAINT `FK_282b3750d4e79136e57f7c9e0c5` FOREIGN KEY (`roleId`) REFERENCES `role` (`id`) ON DELETE CASCADE,
  CONSTRAINT `FK_885bba5cff8a2142f673322ae47` FOREIGN KEY (`menuId`) REFERENCES `menu` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of menu_roles
-- ----------------------------
BEGIN;
INSERT INTO `menu_roles` (`menuId`, `roleId`) VALUES (1, 1);
INSERT INTO `menu_roles` (`menuId`, `roleId`) VALUES (2, 1);
INSERT INTO `menu_roles` (`menuId`, `roleId`) VALUES (3, 1);
INSERT INTO `menu_roles` (`menuId`, `roleId`) VALUES (4, 1);
COMMIT;

-- ----------------------------
-- Table structure for user
-- ----------------------------
DROP TABLE IF EXISTS `user`;
CREATE TABLE `user` (
  `id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `avatar` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `isActive` tinyint NOT NULL DEFAULT '1',
  `isProfilePublic` tinyint NOT NULL DEFAULT '0',
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `IDX_78a916df40e02a9deb1c4b75ed` (`username`),
  UNIQUE KEY `IDX_e12875dfb3b1d92d7d7c5377e2` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of user
-- ----------------------------
BEGIN;
INSERT INTO `user` (`id`, `username`, `email`, `password`, `avatar`, `isActive`, `isProfilePublic`, `createdAt`, `updatedAt`) VALUES (0, 'admin', '1@qq.com', '$2b$10$2fST4wocZuJaiRfTfZJYuOIj23JQW.tYCSRjYx7hW4Ldid8uk5Usy', NULL, 1, 0, '2025-01-15 23:44:46.834691', '2025-01-15 23:46:00.000000');
COMMIT;

-- ----------------------------
-- Table structure for user_roles_role
-- ----------------------------
DROP TABLE IF EXISTS `user_roles_role`;
CREATE TABLE `user_roles_role` (
  `userId` int NOT NULL,
  `roleId` int NOT NULL,
  PRIMARY KEY (`userId`,`roleId`),
  KEY `IDX_5f9286e6c25594c6b88c108db7` (`userId`),
  KEY `IDX_4be2f7adf862634f5f803d246b` (`roleId`),
  CONSTRAINT `FK_4be2f7adf862634f5f803d246b8` FOREIGN KEY (`roleId`) REFERENCES `role` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `FK_5f9286e6c25594c6b88c108db77` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of user_roles_role
-- ----------------------------
BEGIN;
INSERT INTO `user_roles_role` (`userId`, `roleId`) VALUES (0, 1);
COMMIT;

-- ----------------------------
-- Table structure for comments
-- ----------------------------
DROP TABLE IF EXISTS `comments`;
CREATE TABLE `comments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  `authorId` int DEFAULT NULL,
  `profileOwnerId` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FK_comments_author` (`authorId`),
  KEY `FK_comments_profileOwner` (`profileOwnerId`),
  CONSTRAINT `FK_comments_author` FOREIGN KEY (`authorId`) REFERENCES `user` (`id`) ON DELETE SET NULL,
  CONSTRAINT `FK_comments_profileOwner` FOREIGN KEY (`profileOwnerId`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Table structure for likes
-- ----------------------------
DROP TABLE IF EXISTS `likes`;
CREATE TABLE `likes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `likerId` int DEFAULT NULL,
  `profileOwnerId` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `IDX_likes_unique` (`likerId`,`profileOwnerId`),
  KEY `FK_likes_liker` (`likerId`),
  KEY `FK_likes_profileOwner` (`profileOwnerId`),
  CONSTRAINT `FK_likes_liker` FOREIGN KEY (`likerId`) REFERENCES `user` (`id`) ON DELETE CASCADE,
  CONSTRAINT `FK_likes_profileOwner` FOREIGN KEY (`profileOwnerId`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Restore original SQL mode
SET @@SESSION.sql_mode = 'NO_ENGINE_SUBSTITUTION';
SET FOREIGN_KEY_CHECKS = 1;