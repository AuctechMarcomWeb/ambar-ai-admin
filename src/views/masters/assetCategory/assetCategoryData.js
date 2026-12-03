// ========== ASSET CATEGORY DUMMY DATA (API removed) ==========
// Asset Category Master ka data — Asset master aur jaha bhi category chahiye wahan se yahi import hota hai.
export const ASSET_CATEGORY_DATA = [
  {
    id: 1,
    categoryId: "ACAT-0001",
    categoryName: "Machinery",
    assetType: "Production",
    maintenanceRequired: "Yes",
    defaultMaintenanceFrequency: "Monthly",
    depreciationRate: 15,
    usefulLifeYears: 10,
    description: "Production machines — CNC, printing, corrugation, die-cutting",
    status: "Active",
  },
  {
    id: 2,
    categoryId: "ACAT-0002",
    categoryName: "Building",
    assetType: "Support",
    maintenanceRequired: "Yes",
    defaultMaintenanceFrequency: "Yearly",
    depreciationRate: 5,
    usefulLifeYears: 30,
    description: "Factory sheds, warehouses and office buildings",
    status: "Active",
  },
  {
    id: 3,
    categoryId: "ACAT-0003",
    categoryName: "Vehicle",
    assetType: "Support",
    maintenanceRequired: "Yes",
    defaultMaintenanceFrequency: "Quarterly",
    depreciationRate: 15,
    usefulLifeYears: 8,
    description: "Company owned trucks, forklifts and cars",
    status: "Active",
  },
  {
    id: 4,
    categoryId: "ACAT-0004",
    categoryName: "IT Equipment",
    assetType: "Office",
    maintenanceRequired: "No",
    defaultMaintenanceFrequency: "Yearly",
    depreciationRate: 40,
    usefulLifeYears: 3,
    description: "Computers, printers, servers and network devices",
    status: "Active",
  },
  {
    id: 5,
    categoryId: "ACAT-0005",
    categoryName: "Furniture",
    assetType: "Office",
    maintenanceRequired: "No",
    defaultMaintenanceFrequency: "Yearly",
    depreciationRate: 10,
    usefulLifeYears: 10,
    description: "Office tables, chairs, racks and storage",
    status: "Active",
  },
  {
    id: 6,
    categoryId: "ACAT-0006",
    categoryName: "Utility Equipment",
    assetType: "Utility",
    maintenanceRequired: "Yes",
    defaultMaintenanceFrequency: "Monthly",
    depreciationRate: 15,
    usefulLifeYears: 12,
    description: "DG sets, compressors, boilers and transformers",
    status: "Active",
  },
  {
    id: 7,
    categoryId: "ACAT-0007",
    categoryName: "Safety Equipment",
    assetType: "Support",
    maintenanceRequired: "Yes",
    defaultMaintenanceFrequency: "Half Yearly",
    depreciationRate: 15,
    usefulLifeYears: 5,
    description: "Fire extinguishers, hydrants and CCTV",
    status: "Inactive",
  },
];

// In-memory store (no API) — Asset Category list me add/edit/delete hone par update hota hai
let categoryStore = ASSET_CATEGORY_DATA;
export const setAssetCategoryStore = (list) => {
  categoryStore = list;
};

// Active category names — Select options ke liye (Asset master etc.)
export const getActiveAssetCategories = () =>
  categoryStore.filter((item) => item.status === "Active").map((item) => item.categoryName);
