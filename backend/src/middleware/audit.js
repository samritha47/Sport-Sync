import AuditLog from '../models/AuditLog.js';

export async function writeAudit({ actor, action, resource, resourceId, tenantId, details = {} }) {
  try {
    await AuditLog.create({ actor, action, resource, resourceId, tenantId: tenantId || 'public', details });
  } catch (error) {
    console.error('Audit log write failed:', error.message);
  }
}
