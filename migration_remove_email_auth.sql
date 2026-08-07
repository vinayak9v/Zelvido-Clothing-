-- Email/OTP auth removal: register/login ab sirf name+phone+password / phone+password se hote hain.
-- `email` column delete nahi kar rahe (data safe rahega, profile mein future mein kaam aa sakta hai),
-- sirf NOT NULL hata rahe hain taaki naye users bina email ke register ho sakein.
-- UNIQUE KEY already NULL-safe hai MySQL mein (multiple NULLs allowed), koi tooट-phoot nahi hogi.

ALTER TABLE `user` MODIFY `email` VARCHAR(255) NULL;

-- Optional (recommended): purane un users ko bhi verified maar do jo OTP verify nahi kar paaye the.
-- Naya login code ab isVerified check hi nahi karta, lekin data clean rehne ke liye yeh chala sakte ho.
UPDATE `user` SET `isVerified` = 1 WHERE `isVerified` = 0;
