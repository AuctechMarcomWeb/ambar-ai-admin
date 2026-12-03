// ========== PURPOSE OF VISIT DUMMY DATA (API removed) ==========
// Purpose of Visit Master ka data — Gate Entry aur jaha bhi purpose chahiye wahan se yahi import hota hai.
export const PURPOSE_OF_VISIT_DATA = [
  {
    id: 1,
    purposeId: "POV-0001",
    purposeName: "Material Delivery",
    applicableFor: "Incoming",
    maxTimeInside: 120,
    approvalRequired: "No",
    documentRequired: "Yes",
    description: "Vendor vehicle bringing raw material / goods to the facility",
    status: "Active",
  },
  {
    id: 2,
    purposeId: "POV-0002",
    purposeName: "Material Pickup",
    applicableFor: "Incoming",
    maxTimeInside: 90,
    approvalRequired: "No",
    documentRequired: "Yes",
    description: "Customer / transporter vehicle collecting material",
    status: "Active",
  },
  {
    id: 3,
    purposeId: "POV-0003",
    purposeName: "Dispatch",
    applicableFor: "Both",
    maxTimeInside: 180,
    approvalRequired: "No",
    documentRequired: "Yes",
    description: "Vehicle placed for finished goods dispatch",
    status: "Active",
  },
  {
    id: 4,
    purposeId: "POV-0004",
    purposeName: "Vehicle Return",
    applicableFor: "Incoming",
    maxTimeInside: 60,
    approvalRequired: "No",
    documentRequired: "No",
    description: "Company / transporter vehicle returning after trip",
    status: "Active",
  },
  {
    id: 5,
    purposeId: "POV-0005",
    purposeName: "Service Visit",
    applicableFor: "Both",
    maxTimeInside: 240,
    approvalRequired: "Yes",
    documentRequired: "No",
    description: "Maintenance / service engineer vehicle",
    status: "Active",
  },
  {
    id: 6,
    purposeId: "POV-0006",
    purposeName: "Scrap Removal",
    applicableFor: "Outgoing",
    maxTimeInside: 120,
    approvalRequired: "Yes",
    documentRequired: "Yes",
    description: "Scrap / waste material lifting from premises",
    status: "Inactive",
  },
  {
    id: 7,
    purposeId: "POV-0007",
    purposeName: "Other",
    applicableFor: "Both",
    maxTimeInside: 60,
    approvalRequired: "Yes",
    documentRequired: "No",
    description: "Any other visit — remarks mandatory at gate",
    status: "Active",
  },
];

// In-memory store (no API) — Purpose of Visit list me add/edit/delete hone par update hota hai
let purposeStore = PURPOSE_OF_VISIT_DATA;
export const setPurposeOfVisitStore = (list) => {
  purposeStore = list;
};

// Active purpose names — Select options ke liye (Gate Entry etc.)
// movementType diya ho to sirf us movement (Incoming / Outgoing) wale purpose aate hain
export const getActivePurposes = (movementType) =>
  purposeStore
    .filter((item) => item.status === "Active")
    .filter(
      (item) =>
        !movementType || item.applicableFor === "Both" || item.applicableFor === movementType,
    )
    .map((item) => item.purposeName);
