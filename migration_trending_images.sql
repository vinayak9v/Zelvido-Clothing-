-- Home page "Trending" marquee images, managed from the admin panel.
CREATE TABLE IF NOT EXISTS trendingimage (
  id INT AUTO_INCREMENT PRIMARY KEY,
  imageUrl VARCHAR(500) NOT NULL,
  sortOrder INT NOT NULL DEFAULT 0,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
