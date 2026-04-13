CREATE DATABASE IF NOT EXISTS CWSMS;
USE CWSMS;

CREATE TABLE IF NOT EXISTS AppUser (
  UserId INT AUTO_INCREMENT PRIMARY KEY,
  Username VARCHAR(50) NOT NULL UNIQUE,
  PasswordHash VARCHAR(255) NOT NULL,
  FullName VARCHAR(100) NOT NULL,
  Role VARCHAR(20) NOT NULL DEFAULT 'staff',
  CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS Package (
  PackageNumber INT AUTO_INCREMENT PRIMARY KEY,
  PackageName VARCHAR(100) NOT NULL,
  PackageDescription VARCHAR(255) NOT NULL,
  PackagePrice DECIMAL(10,2) NOT NULL
);

CREATE TABLE IF NOT EXISTS Car (
  PlateNumber VARCHAR(20) PRIMARY KEY,
  CarType VARCHAR(50) NOT NULL,
  CarSize VARCHAR(50) NOT NULL,
  DriverName VARCHAR(100) NOT NULL,
  PhoneNumber VARCHAR(20) NOT NULL
);

CREATE TABLE IF NOT EXISTS ServicePackage (
  RecordNumber INT AUTO_INCREMENT PRIMARY KEY,
  ServiceDate DATE NOT NULL,
  PlateNumber VARCHAR(20) NOT NULL,
  PackageNumber INT NOT NULL,
  CONSTRAINT fk_service_car FOREIGN KEY (PlateNumber) REFERENCES Car(PlateNumber) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_service_package FOREIGN KEY (PackageNumber) REFERENCES Package(PackageNumber) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS Payment (
  PaymentNumber INT AUTO_INCREMENT PRIMARY KEY,
  AmountPaid DECIMAL(10,2) NOT NULL,
  PaymentDate DATE NOT NULL,
  RecordNumber INT NOT NULL,
  CONSTRAINT fk_payment_service FOREIGN KEY (RecordNumber) REFERENCES ServicePackage(RecordNumber) ON DELETE CASCADE ON UPDATE CASCADE
);

INSERT INTO Package (PackageName, PackageDescription, PackagePrice)
SELECT * FROM (
  SELECT 'Basic Wash', 'Exterior wash and quick dry', 5000.00
  UNION ALL
  SELECT 'Classic Wash', 'Exterior + interior basic cleaning', 10000.00
  UNION ALL
  SELECT 'Premium Wash', 'Full cleaning, wax, tire shine and polish', 20000.00
) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM Package);

INSERT INTO AppUser (Username, PasswordHash, FullName, Role)
SELECT * FROM (
  SELECT 'admin', '$2b$10$H3hImYRv6XcLwiy279/s2uJKFPx99N1gRyiMZEXSCZGvN2IE/pXgW', 'System Administrator', 'admin'
) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM AppUser WHERE Username = 'admin');
