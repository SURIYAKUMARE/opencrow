export const accountRoles = new Set(['user', 'admin', 'superadmin']);

export function isAdministrator(role) {
  return role === 'admin' || role === 'superadmin';
}
