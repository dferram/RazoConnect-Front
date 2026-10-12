'use strict';

function requirePositiveId(value, label = 'Identificador') {
  const validType = typeof value === 'number' || typeof value === 'string';
  const id = validType && value !== '' ? Number(value) : NaN;
  if (!Number.isSafeInteger(id) || id <= 0) {
    const error = new Error(`${label} ausente o inválido`);
    error.status = 403;
    error.code = 'INVALID_CONTEXT';
    throw error;
  }
  return id;
}

function requireTenantId(context) {
  const value = context && typeof context === 'object'
    ? context.tenant?.tenant_id
    : context;
  return requirePositiveId(value, 'Tenant');
}

module.exports = { requirePositiveId, requireTenantId };
