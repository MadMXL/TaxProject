// Who may use the app. Loaded by index.html and login.html.
// A signed-in account needs a role in users/{uid}. "Remove access" (Team & Roles, Director only)
// clears the role and keeps removedRole / removedAt / removedBy, so it can be put back.
// The Firebase login itself can only be deleted in the Firebase Console.
const ROLES = ['admin', 'manager', 'sales', 'technician'];

function hasAccess(record) {
  return !!record && ROLES.includes(record.role);
}

// What to write to users/{uid} (null removes a field).
function removedRecord(record, by) {
  return { role: null, removedRole: record.role, removedAt: new Date().toISOString(), removedBy: by || '' };
}
function restoredRecord(record) {
  return { role: ROLES.includes(record.removedRole) ? record.removedRole : 'sales', removedRole: null, removedAt: null, removedBy: null };
}

// The app keeps a copy of every list on the device for offline use. Someone without access
// must not keep it; their own display settings stay.
function clearLocalData() {
  try {
    for (const key of Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i))) {
      if (!/^(appLang|appMode|a11y)/.test(key)) localStorage.removeItem(key);
    }
    sessionStorage.clear();
  } catch (e) {}
}

function noAccessText() {
  let th = false;
  try { th = localStorage.getItem('appLang') === 'th'; } catch (e) {}
  return th ? 'บัญชีนี้ไม่มีสิทธิ์เข้าใช้งาน กรุณาติดต่อผู้อำนวยการ' : 'This account has no access to SmartLedger. Please ask the Director.';
}
