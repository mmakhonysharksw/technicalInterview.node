-- CreateTable
CREATE TABLE "Station" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "num" INTEGER NOT NULL,
    "lat" REAL NOT NULL,
    "lon" REAL NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'AVAILABLE',
    "fastCharge" BOOLEAN NOT NULL DEFAULT false,
    "serialNumber" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "flexProgram" BOOLEAN NOT NULL DEFAULT false,
    "maxPower" INTEGER NOT NULL,
    "managerOrganizationId" INTEGER,
    "powerCategoryId" INTEGER,
    CONSTRAINT "Station_managerOrganizationId_fkey" FOREIGN KEY ("managerOrganizationId") REFERENCES "ManagerOrganization" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Station_powerCategoryId_fkey" FOREIGN KEY ("powerCategoryId") REFERENCES "PowerCategory" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ManagerOrganization" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "organizationName" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "PowerCategory" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "category" TEXT NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "Station_serialNumber_key" ON "Station"("serialNumber");

-- CreateIndex
CREATE UNIQUE INDEX "ManagerOrganization_organizationName_key" ON "ManagerOrganization"("organizationName");

-- CreateIndex
CREATE UNIQUE INDEX "PowerCategory_category_key" ON "PowerCategory"("category");
