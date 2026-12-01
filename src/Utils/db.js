// LocalStorage Database helper for TFMS React

export const initSampleData = () => {
  const data = {
    partners: [
      { id: 1, code: 'PRT-000001', name: 'Al Habtoor Group', contact: 'Ahmed Al Habtoor', mobile: '0501112222', email: 'info@alhabtoor.ae', status: 'Active' },
      { id: 2, code: 'PRT-000002', name: 'Emaar Properties', contact: 'Mohammed Alabbar', mobile: '0503334444', email: 'info@emaar.com', status: 'Active' },
      { id: 3, code: 'PRT-000003', name: 'Nakheel LLC', contact: 'Ali Rashid', mobile: '0505556666', email: 'info@nakheel.ae', status: 'Active' },
      { id: 4, code: 'PRT-000004', name: 'Dubai Properties', contact: 'Saeed Al Marri', mobile: '0507778888', email: 'info@dubaiprops.ae', status: 'Active' },
      { id: 5, code: 'PRT-000005', name: 'Meraas Holding', contact: 'Abdulla Habbai', mobile: '0509990000', email: 'info@meraas.ae', status: 'Active' },
      { id: 6, code: 'PRT-000006', name: 'Damac Properties', contact: 'Hussain Sajwani', mobile: '0501234567', email: 'info@damac.ae', status: 'Active' },
      { id: 7, code: 'PRT-000007', name: 'Azizi Developments', contact: 'Farhad Azizi', mobile: '0502345678', email: 'info@azizi.ae', status: 'Inactive' }
    ],
    owners: [
      { id: 1, code: 'OWN-000001', name: 'Abdullah Al Maktoum', contact: '0501234567', email: 'abdullah@owner.ae', status: 'Active' },
      { id: 2, code: 'OWN-000002', name: 'Fatima Al Sharji', contact: '0509876543', email: 'fatima@owner.ae', status: 'Active' },
      { id: 3, code: 'OWN-000003', name: 'Mohammed Al Gergawi', contact: '0504567890', email: 'mohammed@owner.ae', status: 'Active' },
      { id: 4, code: 'OWN-000004', name: 'Saeed Al Tayer', contact: '0507890123', email: 'saeed@owner.ae', status: 'Active' },
      { id: 5, code: 'OWN-000005', name: 'Mariam Al Suwaidi', contact: '0508901234', email: 'mariam@owner.ae', status: 'Active' },
      { id: 6, code: 'OWN-000006', name: 'Khalid Al Falasi', contact: '0509012345', email: 'khalid@owner.ae', status: 'Inactive' }
    ],
    floors: [
      { id: 1, name: 'Ground Floor', number: 0, status: 'Active' },
      { id: 2, name: 'First Floor', number: 1, status: 'Active' },
      { id: 3, name: 'Second Floor', number: 2, status: 'Active' },
      { id: 4, name: 'Third Floor', number: 3, status: 'Active' },
      { id: 5, name: 'Fourth Floor', number: 4, status: 'Active' },
      { id: 6, name: 'Fifth Floor', number: 5, status: 'Active' }
    ],
    roomStatuses: [
      { id: 1, name: 'Vacant' },
      { id: 2, name: 'Occupied' },
      { id: 3, name: 'Reserved' },
      { id: 4, name: 'Maintenance' },
      { id: 5, name: 'Blocked' }
    ],
    paymentModes: [
      { id: 1, name: 'Cheque', status: 'Active' },
      { id: 2, name: 'Cash', status: 'Active' },
      { id: 3, name: 'Bank Transfer', status: 'Active' },
      { id: 4, name: 'Credit Card', status: 'Active' },
      { id: 5, name: 'Debit Card', status: 'Active' },
      { id: 6, name: 'Online Payment', status: 'Active' }
    ],
    fundPools: [
      { id: 1, code: 'FP-000001', name: 'Main Operations', status: 'Active', balance: 485000 },
      { id: 2, code: 'FP-000002', name: 'Maintenance Reserve', status: 'Active', balance: 128000 },
      { id: 3, code: 'FP-000003', name: 'Security Deposit', status: 'Active', balance: 342000 },
      { id: 4, code: 'FP-000004', name: 'Owner Payouts', status: 'Active', balance: 218000 },
      { id: 5, code: 'FP-000005', name: 'Partner Commissions', status: 'Active', balance: 96000 }
    ],
    camps: [
      { id: 1, code: 'CMP001', name: 'Al Nahda Camp', rooms: 23, floors: 3, status: 'Active', partners: [{ id: 1, type: 'percentage', value: 20 }, { id: 2, type: 'fixed', value: 5000 }], owners: [{ id: 1, type: 'percentage', value: 15 }] },
      { id: 2, code: 'CMP002', name: 'Dubai Silicon Oasis', rooms: 16, floors: 2, status: 'Active', partners: [{ id: 3, type: 'fixed', value: 3000 }], owners: [{ id: 2, type: 'percentage', value: 10 }] },
      { id: 3, code: 'CMP003', name: 'Jebel Ali Village', rooms: 13, floors: 2, status: 'Active', partners: [{ id: 4, type: 'percentage', value: 25 }], owners: [{ id: 3, type: 'percentage', value: 12 }] },
      { id: 4, code: 'CMP004', name: 'Deira Waterfront', rooms: 34, floors: 4, status: 'Active', partners: [{ id: 5, type: 'fixed', value: 7000 }, { id: 6, type: 'percentage', value: 15 }], owners: [{ id: 4, type: 'percentage', value: 8 }] },
      { id: 5, code: 'CMP005', name: 'Dubai Marina Towers', rooms: 18, floors: 3, status: 'Active', partners: [{ id: 7, type: 'percentage', value: 18 }], owners: [{ id: 5, type: 'percentage', value: 12 }] },
      { id: 6, code: 'CMP006', name: 'Al Barsha Heights', rooms: 26, floors: 4, status: 'Active', partners: [{ id: 1, type: 'fixed', value: 4000 }], owners: [{ id: 6, type: 'percentage', value: 10 }] }
    ],
    rooms: [],
    tenants: [
      { id: 1, type: 'Individual', name: 'Ahmed Mohammed Al Rashidi', passport: 'A123456', nationality: 'UAE', emiratesId: '784-1980-1234567-1', contact: '0501112233', whatsapp: '0501112233', email: 'ahmed@example.com', address: 'Villa 12, Al Nahda, Dubai', status: 'Active', company: '', tradeLicense: '', licensingAuthority: '', numberOfCoOccupants: '2', plotNo: '123-456', makaniNo: '22334455', propertyArea: '48', premisesNo: '00112233', lessorName: 'Abdullah Al Maktoum', lessorEid: '784-1960-1111111-1', lessorLicense: 'LL-2020-001', lessorLicAuthority: 'Dubai Land Department', lessorEmail: 'abdullah@owner.ae', lessorPhone: '0501234567' },
      { id: 2, type: 'Company', name: 'Al Shamsi Trading LLC', passport: 'B789012', nationality: 'UAE', emiratesId: '784-1985-9876543-2', contact: '0504445566', whatsapp: '0504445566', email: 'info@alshamsi.ae', address: 'Office 301, Business Bay, Dubai', status: 'Active', company: 'Al Shamsi Trading LLC', tradeLicense: 'TL-2023-001', licensingAuthority: 'Dubai Economy', numberOfCoOccupants: '5', plotNo: '789-012', makaniNo: '33445566', propertyArea: '120', premisesNo: '00223344', lessorName: 'Fatima Al Sharji', lessorEid: '784-1970-2222222-2', lessorLicense: 'LL-2019-002', lessorLicAuthority: 'Dubai Land Department', lessorEmail: 'fatima@owner.ae', lessorPhone: '0509876543' },
      { id: 3, type: 'Individual', name: 'Khalid Yusuf Al Falasi', passport: 'C345678', nationality: 'Egypt', emiratesId: '784-1990-4567890-3', contact: '0507778899', whatsapp: '0507778899', email: 'khalid@example.com', address: 'Flat 5B, Deira, Dubai', status: 'Active', company: '', tradeLicense: '', licensingAuthority: '', numberOfCoOccupants: '1', plotNo: '321-654', makaniNo: '44556677', propertyArea: '35', premisesNo: '00334455', lessorName: 'Mohammed Al Gergawi', lessorEid: '784-1965-3333333-3', lessorLicense: 'LL-2021-003', lessorLicAuthority: 'Dubai Land Department', lessorEmail: 'mohammed@owner.ae', lessorPhone: '0504567890' },
      { id: 4, type: 'Individual', name: 'Mariam Jaber Al Suwaidi', passport: 'D901234', nationality: 'UAE', emiratesId: '784-1992-5678901-4', contact: '0508889900', whatsapp: '0508889900', email: 'mariam@example.com', address: 'Villa 7, Jumeirah, Dubai', status: 'Active', company: '', tradeLicense: '', licensingAuthority: '', numberOfCoOccupants: '3', plotNo: '654-321', makaniNo: '55667788', propertyArea: '62', premisesNo: '00445566', lessorName: 'Saeed Al Tayer', lessorEid: '784-1958-4444444-4', lessorLicense: 'LL-2018-004', lessorLicAuthority: 'Dubai Land Department', lessorEmail: 'saeed@owner.ae', lessorPhone: '0507890123' },
      { id: 5, type: 'Company', name: 'Al Mazrouei Group', passport: 'E567890', nationality: 'UAE', emiratesId: '784-1988-2345678-5', contact: '0506667788', whatsapp: '0506667788', email: 'info@almazrouei.ae', address: 'Floor 8, DIFC, Dubai', status: 'Active', company: 'Al Mazrouei Group', tradeLicense: 'TL-2024-002', licensingAuthority: 'DIFC Authority', numberOfCoOccupants: '10', plotNo: '987-654', makaniNo: '66778899', propertyArea: '250', premisesNo: '00556677', lessorName: 'Mariam Al Suwaidi', lessorEid: '784-1972-5555555-5', lessorLicense: 'LL-2022-005', lessorLicAuthority: 'Dubai Land Department', lessorEmail: 'mariam@owner.ae', lessorPhone: '0508901234' },
      { id: 6, type: 'Individual', name: 'Noora Hassan Al Kaabi', passport: 'F234567', nationality: 'UAE', emiratesId: '784-1995-3456789-6', contact: '0509990011', whatsapp: '0509990011', email: 'noora@example.com', address: 'Flat 2A, Al Barsha, Dubai', status: 'Active', company: '', tradeLicense: '', licensingAuthority: '', numberOfCoOccupants: '1', plotNo: '111-222', makaniNo: '77889900', propertyArea: '40', premisesNo: '00667788', lessorName: 'Khalid Al Falasi', lessorEid: '784-1962-6666666-6', lessorLicense: 'LL-2020-006', lessorLicAuthority: 'Dubai Land Department', lessorEmail: 'khalid@owner.ae', lessorPhone: '0509012345' },
      { id: 7, type: 'Company', name: 'Al Ghurair Group LLC', passport: 'G456789', nationality: 'UAE', emiratesId: '784-1983-4567890-7', contact: '0501122334', whatsapp: '0501122334', email: 'info@alghurair.com', address: 'Al Ghurair Tower, Deira, Dubai', status: 'Active', company: 'Al Ghurair Group', tradeLicense: 'TL-2023-007', licensingAuthority: 'Dubai Economy', numberOfCoOccupants: '20', plotNo: '333-444', makaniNo: '88990011', propertyArea: '500', premisesNo: '00778899', lessorName: 'Abdullah Al Maktoum', lessorEid: '784-1960-1111111-1', lessorLicense: 'LL-2017-007', lessorLicAuthority: 'Dubai Land Department', lessorEmail: 'abdullah@owner.ae', lessorPhone: '0501234567' },
      { id: 8, type: 'Individual', name: 'Rashid Salem Al Maktoum', passport: 'H789012', nationality: 'UAE', emiratesId: '784-1975-5678901-8', contact: '0502233445', whatsapp: '0502233445', email: 'rashid@example.com', address: 'Palm Villa 3, Palm Jumeirah, Dubai', status: 'Active', company: '', tradeLicense: '', licensingAuthority: '', numberOfCoOccupants: '4', plotNo: '555-666', makaniNo: '99001122', propertyArea: '180', premisesNo: '00889900', lessorName: 'Saeed Al Tayer', lessorEid: '784-1958-4444444-4', lessorLicense: 'LL-2019-008', lessorLicAuthority: 'Dubai Land Department', lessorEmail: 'saeed@owner.ae', lessorPhone: '0507890123' },
      { id: 9, type: 'Individual', name: 'Priya Sharma', passport: 'IN9876', nationality: 'India', emiratesId: '784-1991-6789012-9', contact: '0503344556', whatsapp: '0503344556', email: 'priya@example.com', address: 'Flat 8C, Bur Dubai, Dubai', status: 'Active', company: '', tradeLicense: '', licensingAuthority: '', numberOfCoOccupants: '2', plotNo: '222-333', makaniNo: '11223344', propertyArea: '42', premisesNo: '00990011', lessorName: 'Mohammed Al Gergawi', lessorEid: '784-1965-3333333-3', lessorLicense: 'LL-2020-009', lessorLicAuthority: 'Dubai Land Department', lessorEmail: 'mohammed@owner.ae', lessorPhone: '0504567890' },
      { id: 10, type: 'Company', name: 'TechBridge Solutions FZCO', passport: 'PK5543', nationality: 'Pakistan', emiratesId: '784-1987-7890123-0', contact: '0504455667', whatsapp: '0504455667', email: 'info@techbridge.ae', address: 'Office 12, Dubai Internet City', status: 'Active', company: 'TechBridge Solutions FZCO', tradeLicense: 'TL-2022-010', licensingAuthority: 'DIFC Authority', numberOfCoOccupants: '15', plotNo: '444-555', makaniNo: '22334455', propertyArea: '320', premisesNo: '01001122', lessorName: 'Fatima Al Sharji', lessorEid: '784-1970-2222222-2', lessorLicense: 'LL-2021-010', lessorLicAuthority: 'Dubai Land Department', lessorEmail: 'fatima@owner.ae', lessorPhone: '0509876543' }
    ],
    otherPersons: [
      { id: 1, code: 'OP-001', designation: 'Manager', name: 'Ramesh Verma', mobile: '9876543210', email: 'ramesh@example.com', address: '12, MG Road', city: 'Mumbai', state: 'Maharashtra', pincode: '400001', remarks: '', status: 'Active' },
      { id: 2, code: 'OP-002', designation: 'Accountant', name: 'Sunita Sharma', mobile: '9876543211', email: 'sunita@example.com', address: '45, Civil Lines', city: 'Lucknow', state: 'Uttar Pradesh', pincode: '226001', remarks: 'Part time', status: 'Active' },
      { id: 3, code: 'OP-003', designation: 'Security Guard', name: 'Mohan Das', mobile: '9876543212', email: '', address: 'Near Bus Stand', city: 'Jaipur', state: 'Rajasthan', pincode: '302001', remarks: '', status: 'Inactive' },
      { id: 4, code: 'OP-004', designation: 'Supervisor', name: 'Vikram Singh', mobile: '9876543213', email: 'vikram@example.com', address: '34, Lal Bahadur Nagar', city: 'Delhi', state: 'Delhi', pincode: '110001', remarks: 'Day shift', status: 'Active' },
      { id: 5, code: 'OP-005', designation: 'Technician', name: 'Anwar Hussain', mobile: '9876543214', email: 'anwar@example.com', address: '22, Shivaji Marg', city: 'Pune', state: 'Maharashtra', pincode: '411001', remarks: 'AC expert', status: 'Active' }
    ],
    designations: [
      { id: 1, code: 'DES-001', name: 'Manager', status: 'Active' },
      { id: 2, code: 'DES-002', name: 'Supervisor', status: 'Active' },
      { id: 3, code: 'DES-003', name: 'Accountant', status: 'Active' },
      { id: 4, code: 'DES-004', name: 'Security Guard', status: 'Active' },
      { id: 5, code: 'DES-005', name: 'Technician', status: 'Active' },
      { id: 6, code: 'DES-006', name: 'Cleaner', status: 'Active' }
    ],
    roles: [
      { id: 1, roleId: 'RL-000001', roleName: 'Super Administrator', status: 'Active' },
      { id: 2, roleId: 'RL-000002', roleName: 'Administrator', status: 'Active' },
      { id: 3, roleId: 'RL-000003', roleName: 'Partner', status: 'Active' },
      { id: 4, roleId: 'RL-000004', roleName: 'Owner / Landlord', status: 'Active' },
      { id: 5, roleId: 'RL-000005', roleName: 'Fund Pool Manager', status: 'Active' },
      { id: 6, roleId: 'RL-000006', roleName: 'Tenant', status: 'Active' },
      { id: 7, roleId: 'RL-000007', roleName: 'Other Person', status: 'Active' },
      { id: 8, roleId: 'RL-000008', roleName: 'Camp Manager', status: 'Active' },
      { id: 9, roleId: 'RL-000009', roleName: 'Accountant', status: 'Active' },
      { id: 10, roleId: 'RL-000010', roleName: 'Viewer', status: 'Active' }
    ],
    accountsHeads: [
      { id: 1, code: 'AH-001', name: 'Cash in Hand', type: 'Asset', status: 'Active' },
      { id: 2, code: 'AH-002', name: 'Cash at Bank', type: 'Asset', status: 'Active' },
      { id: 3, code: 'AH-003', name: 'Petty Cash', type: 'Asset', status: 'Active' },
      { id: 4, code: 'AH-004', name: 'Accounts Receivable', type: 'Asset', status: 'Active' },
      { id: 5, code: 'AH-005', name: 'Security Deposit (Received)', type: 'Asset', status: 'Active' },
      { id: 6, code: 'AH-006', name: 'Advance Rent Received', type: 'Asset', status: 'Active' },
      { id: 7, code: 'AH-007', name: 'Security Deposit Payable', type: 'Liability', status: 'Active' },
      { id: 8, code: 'AH-008', name: 'Accounts Payable', type: 'Liability', status: 'Active' },
      { id: 9, code: 'AH-009', name: 'Advance from Tenant', type: 'Liability', status: 'Active' },
      { id: 10, code: 'AH-010', name: 'Salaries Payable', type: 'Liability', status: 'Active' },
      { id: 11, code: 'AH-011', name: 'Rent Income', type: 'Income', status: 'Active' },
      { id: 12, code: 'AH-012', name: 'Room Rent', type: 'Income', status: 'Active' },
      { id: 13, code: 'AH-013', name: 'Maintenance Charge Income', type: 'Income', status: 'Active' },
      { id: 14, code: 'AH-014', name: 'Parking Charge Income', type: 'Income', status: 'Active' },
      { id: 15, code: 'AH-015', name: 'Service Charge Income', type: 'Income', status: 'Active' },
      { id: 16, code: 'AH-016', name: 'Late Payment Penalty', type: 'Income', status: 'Active' },
      { id: 17, code: 'AH-017', name: 'Miscellaneous Income', type: 'Income', status: 'Active' },
      { id: 18, code: 'AH-018', name: 'Maintenance Expense', type: 'Expense', status: 'Active' },
      { id: 19, code: 'AH-019', name: 'Electricity Expense', type: 'Expense', status: 'Active' },
      { id: 20, code: 'AH-020', name: 'Water & Sewage Expense', type: 'Expense', status: 'Active' },
      { id: 21, code: 'AH-021', name: 'Cleaning & Housekeeping', type: 'Expense', status: 'Active' },
      { id: 22, code: 'AH-022', name: 'Security Expense', type: 'Expense', status: 'Active' },
      { id: 23, code: 'AH-023', name: 'Salaries & Wages', type: 'Expense', status: 'Active' },
      { id: 24, code: 'AH-024', name: 'Repair & Renovation', type: 'Expense', status: 'Active' },
      { id: 25, code: 'AH-025', name: 'Administrative Expense', type: 'Expense', status: 'Active' },
      { id: 26, code: 'AH-026', name: 'Insurance Expense', type: 'Expense', status: 'Active' },
      { id: 27, code: 'AH-027', name: 'Bank Charges', type: 'Expense', status: 'Active' },
      { id: 28, code: 'AH-028', name: 'Miscellaneous Expense', type: 'Expense', status: 'Active' },
      { id: 29, code: 'AH-029', name: 'Owner Capital', type: 'Capital', status: 'Active' },
      { id: 30, code: 'AH-030', name: 'Partner Capital', type: 'Capital', status: 'Active' },
      { id: 31, code: 'AH-031', name: 'Retained Earnings', type: 'Capital', status: 'Active' }
    ],
    contracts: [],
    payments: [],
    waivers: [],
    transactions: [],
    incomes: [],
    expenses: [],
    nextIds: {
      partner: 8, owner: 7, floor: 7, roomStatus: 6, paymentMode: 7, fundPool: 6, camp: 7, room: 1,
      tenant: 11, contract: 1, payment: 1, waiver: 1, transaction: 1,
      accountsHead: 32, designation: 7, otherPerson: 6, role: 11, income: 1, expense: 1
    }
  };

  // Rooms generation
  let _rid = 1;
  const _rdata = [
    { camp: 1, floor: 1, prefix: 'NA', from: 101, to: 115, price: 1200 },
    { camp: 1, floor: 2, prefix: 'NA', from: 201, to: 210, price: 1500 },
    { camp: 2, floor: 1, prefix: 'DS', from: 101, to: 112, price: 1800 },
    { camp: 2, floor: 2, prefix: 'DS', from: 201, to: 207, price: 2100 },
    { camp: 3, floor: 1, prefix: 'JA', from: 101, to: 108, price: 2200 },
    { camp: 3, floor: 2, prefix: 'JA', from: 201, to: 207, price: 2500 },
    { camp: 4, floor: 1, prefix: 'DW', from: 101, to: 114, price: 1300 },
    { camp: 4, floor: 2, prefix: 'DW', from: 201, to: 212, price: 1600 },
    { camp: 4, floor: 3, prefix: 'DW', from: 301, to: 308, price: 1900 },
    { camp: 5, floor: 1, prefix: 'MT', from: 101, to: 109, price: 2500 },
    { camp: 5, floor: 2, prefix: 'MT', from: 201, to: 207, price: 2800 },
    { camp: 6, floor: 1, prefix: 'BH', from: 101, to: 113, price: 1400 },
    { camp: 6, floor: 2, prefix: 'BH', from: 201, to: 209, price: 1700 },
    { camp: 6, floor: 3, prefix: 'BH', from: 301, to: 306, price: 2000 }
  ];
  const _stMap = { 2: 'Occupied', 3: 'Reserved', 4: 'Maintenance', 5: 'Blocked' };
  const _details = ['Fully Furnished', 'Semi-Furnished', 'Unfurnished', 'Balcony', 'Studio', 'Executive Suite', 'Deluxe Room'];
  _rdata.forEach(rd => {
    for (let i = rd.from; i <= rd.to; i++) {
      const sk = (i % 3 === 0) ? 2 : (i % 4 === 0) ? 3 : (i % 5 === 0) ? 4 : (i % 7 === 0) ? 5 : 1;
      const st = _stMap[sk] || 'Vacant';
      data.rooms.push({
        id: _rid++,
        roomNo: rd.prefix + i,
        campId: rd.camp,
        floorId: rd.floor,
        occupied: st === 'Occupied',
        monthlyPrice: rd.price + (i % 2 === 0 ? 100 : 0) + (i % 3 === 0 ? 50 : 0),
        status: st,
        otherDetails: _details[_rid % 7]
      });
    }
  });
  data.nextIds.room = _rid;

  // Financials generation
  const tenants = data.tenants;
  const camps = data.camps;
  data.contracts = [];
  data.payments = [];
  data.waivers = [];

  for (let ci = 0; ci < 20; ci++) {
    const tenant = tenants[ci % tenants.length];
    const camp = camps[ci % camps.length];
    const rooms = data.rooms.filter(r => r.campId === camp.id && r.status === 'Vacant').slice(0, 2 + ci % 3);
    if (!rooms.length) continue;
    const startDate = new Date(2025, ci % 12, 1);
    const months = 12 + (ci % 3) * 3;
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + months - 1);
    endDate.setDate(28);
    const monthly = rooms.reduce((s, r) => s + r.monthlyPrice, 0);
    const contractTotal = monthly * months;
    const contractId = 'CNT' + String(data.nextIds.contract).padStart(4, '0');
    data.contracts.push({
      id: data.nextIds.contract++,
      contractId: contractId,
      tenantId: tenant.id,
      campId: camp.id,
      roomIds: rooms.map(r => r.id),
      startDate: startDate.toISOString().split('T')[0],
      months: months,
      endDate: endDate.toISOString().split('T')[0],
      monthlyTotal: monthly,
      contractTotal: contractTotal,
      status: ci < 15 ? 'Active' : 'Completed'
    });
    rooms.forEach(r => { r.status = 'Occupied'; r.occupied = true; });

    const dueDate = new Date(startDate);
    for (let inst = 0; inst < months; inst++) {
      const dd = new Date(dueDate);
      dd.setDate(1);
      const paid = (inst % 2 === 0) || (ci < 8) || (inst % 3 === 1);
      const pm = data.paymentModes[inst % data.paymentModes.length];
      const fp = data.fundPools[inst % 3];
      data.payments.push({
        id: data.nextIds.payment++,
        contractId: contractId,
        installmentNo: inst + 1,
        amount: monthly,
        dueDate: dd.toISOString().split('T')[0],
        paidAmount: paid ? monthly : 0,
        paidDate: paid ? dd.toISOString().split('T')[0] : null,
        status: paid ? 'Paid' : 'Pending',
        paymentMode: pm ? pm.name : 'Cheque',
        paymentModeId: pm ? pm.id : 1,
        chequeNumber: (paid && pm && pm.name === 'Cheque') ? 'CHQ' + String(1000 + inst) : '',
        clearanceDate: paid ? dd.toISOString().split('T')[0] : '',
        description: paid ? 'Monthly rent payment' : 'Due rent',
        receivedBy: paid ? tenant.name : '',
        receivedContact: paid ? tenant.contact : '',
        fundPoolId: paid ? (fp ? fp.id : 1) : null,
        fundPoolName: paid ? (fp ? fp.name : 'Main') : ''
      });
      dueDate.setMonth(dueDate.getMonth() + 1);
    }
  }

  // Incomes
  const incMonths = ['2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06'];
  let iid = 1;
  incMonths.forEach(m => {
    data.camps.forEach(camp => {
      const campRev = data.payments.filter(p => {
        const ct = data.contracts.find(c => c.contractId === p.contractId);
        return ct && ct.campId === camp.id && p.status === 'Paid' && (p.dueDate || '').startsWith(m);
      }).reduce((s, p) => s + (p.paidAmount || p.amount || 0), 0);
      if (campRev > 0) {
        const fp = data.fundPools[0];
        data.incomes.push({
          id: iid++,
          incomeId: 'INC-' + String(iid).padStart(6, '0'),
          date: m + '-05',
          mode: 'Bank Transfer',
          head: 'Rent Income',
          fundPool: fp.code,
          fundPoolName: fp.name,
          amount: campRev,
          purpose: 'Monthly rent - ' + camp.name,
          source: 'Room Payment',
          sourceRef: ''
        });
      }
    });
    // Extra incomes
    data.incomes.push({
      id: iid++,
      incomeId: 'INC-' + String(iid).padStart(6, '0'),
      date: m + '-15',
      mode: 'Cash',
      head: 'Service Charge Income',
      fundPool: 'FP-000002',
      fundPoolName: 'Maintenance Reserve',
      amount: 8500 + iid * 100,
      purpose: 'Service charges - ' + m,
      source: 'Manual',
      sourceRef: ''
    });
  });
  data.nextIds.income = iid + 1;

  // Expenses
  const expMonths = ['2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06'];
  let eid = 1;
  const expDefs = [
    { head: 'Salaries & Wages', amt: 47000, role: 'Other Person', recip: 'Ramesh Verma', nature: 'HO', purpose: 'Monthly salaries' },
    { head: 'Electricity Expense', amt: 28500, role: 'Other Person', recip: 'DEWA', nature: 'HO', purpose: 'Electricity bill' },
    { head: 'Water & Sewage Expense', amt: 8200, role: 'Other Person', recip: 'DEWA Water', nature: 'HO', purpose: 'Water charges' },
    { head: 'Security Expense', amt: 18000, role: 'Other Person', recip: 'Mohan Das', nature: 'HO', purpose: 'Security services' },
    { head: 'Cleaning & Housekeeping', amt: 9500, role: 'Other Person', recip: 'CleanPro LLC', nature: 'HO', purpose: 'Cleaning services' },
    { head: 'Maintenance Expense', amt: 14200, role: 'Other Person', recip: 'Ramesh Verma', nature: 'HO', purpose: 'Maintenance work' },
    { head: 'Repair & Renovation', amt: 32000, role: 'Partner', recip: 'Al Habtoor Group', nature: 'Camp', campId: 1, campName: 'Al Nahda Camp', purpose: 'Camp renovation' }
  ];
  expMonths.forEach(m => {
    expDefs.forEach(e => {
      const fp = data.fundPools[0];
      const rec = {
        id: eid++,
        expenseId: 'EXP-' + String(eid).padStart(6, '0'),
        date: m + '-10',
        mode: 'Bank Transfer',
        head: e.head,
        fundPool: fp.code,
        fundPoolName: fp.name,
        amount: e.amt + (eid % 3) * 500,
        role: e.role,
        recipientName: e.recip,
        nature: e.nature,
        purpose: e.purpose + ' - ' + m
      };
      if (e.campId) { rec.campId = e.campId; rec.campName = e.campName; }
      data.expenses.push(rec);
    });
  });
  data.nextIds.expense = eid + 1;

  // Waivers
  let wid = 1;
  data.payments.filter(p => p.status === 'Pending').slice(0, 8).forEach(p => {
    const ct = data.contracts.find(c => c.contractId === p.contractId);
    if (!ct) return;
    const wa = Math.round(p.amount * 0.05);
    data.waivers.push({
      id: wid++,
      tenantId: ct.tenantId,
      contractId: p.contractId,
      installmentNo: p.installmentNo,
      originalAmount: p.amount,
      waiverAmount: wa,
      balanceAmount: p.amount - wa,
      remark: 'Early payment discount',
      waiverDate: '2026-03-15'
    });
    p.amount = p.amount - wa;
  });
  data.nextIds.waiver = wid;

  return data;
};

export const loadTFMSData = () => {
  try {
    const version = localStorage.getItem('tfmsDataVersion');
    if (version !== '5.0') {
      const data = initSampleData();
      localStorage.setItem('tfmsData', JSON.stringify(data));
      localStorage.setItem('tfmsDataVersion', '5.0');
      return data;
    }
    const raw = localStorage.getItem('tfmsData');
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Error loading TFMS data:', e);
  }
  const fallback = initSampleData();
  return fallback;
};

export const saveTFMSData = (data) => {
  try {
    localStorage.setItem('tfmsData', JSON.stringify(data));
    localStorage.setItem('tfmsDataVersion', '5.0');
  } catch (e) {
    console.error('Error saving TFMS data:', e);
  }
};
