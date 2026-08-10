-- Guest checkout: bina login order allow karne ke liye.
-- orders.userId / orders.addressId ko optional bana rahe hain (registered user checkout ke liye
-- waise hi kaam karega), aur guest ke naam/phone/address seedha orders table mein store hoga
-- taaki 'user'/'address' table mein koi fake account na banana pade.

ALTER TABLE `orders`
  MODIFY `userId` INT NULL,
  MODIFY `addressId` INT NULL,
  ADD COLUMN `guestName` VARCHAR(255) NULL AFTER `addressId`,
  ADD COLUMN `guestPhone` VARCHAR(20) NULL AFTER `guestName`,
  ADD COLUMN `guestAddressLine1` VARCHAR(255) NULL AFTER `guestPhone`,
  ADD COLUMN `guestAddressLine2` VARCHAR(255) NULL AFTER `guestAddressLine1`,
  ADD COLUMN `guestCity` VARCHAR(100) NULL AFTER `guestAddressLine2`,
  ADD COLUMN `guestState` VARCHAR(100) NULL AFTER `guestCity`,
  ADD COLUMN `guestPincode` VARCHAR(20) NULL AFTER `guestState`;
