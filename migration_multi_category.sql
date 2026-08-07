-- Multi-category support: junction table between product and category
-- Existing `product.categoryId` column ko as-is chhod rahe hain (primary category ke liye,
-- isse existing pages/APIs kuch nahi todenge). Yeh table sirf extra categories track karega.

CREATE TABLE `productcategory` (
  `id` int NOT NULL AUTO_INCREMENT,
  `productId` int NOT NULL,
  `categoryId` int NOT NULL,
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `productId_categoryId` (`productId`, `categoryId`),
  KEY `categoryId` (`categoryId`),
  CONSTRAINT `productcategory_ibfk_1` FOREIGN KEY (`productId`) REFERENCES `product` (`id`) ON DELETE CASCADE,
  CONSTRAINT `productcategory_ibfk_2` FOREIGN KEY (`categoryId`) REFERENCES `category` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Backfill: jo products already ek category rakhte hain (product.categoryId),
-- unko naye table mein bhi daal do taaki woh apni existing category se "linked" rahein.
INSERT INTO `productcategory` (`productId`, `categoryId`)
SELECT `id`, `categoryId` FROM `product`;
