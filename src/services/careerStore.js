import { careerMock } from '../mocks/index.js';

export const CAREER_ROLES_STORAGE_KEY = 'schiray_career_roles_v1';
export const CAREER_ROLES_EVENT = 'schiray:career-roles-changed';

const DEFAULT_DEPARTMENTS = ['All', 'Hardware', 'Firmware', 'Software', 'Systems'];

let memoryRolesCache = null;

function slugify(value = '') {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function normalizeStringList(value, separator = ',') {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof value === 'string') {
    return value
      .split(separator)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function normalizeRole(role, index = 0) {
  const title = String(role?.title || '').trim() || `Engineering Role ${index + 1}`;
  const baseSlug = slugify(role?.slug || title) || `role-${index + 1}`;
  const id = String(role?.id || '').trim() || baseSlug;

  return {
    id,
    slug: baseSlug,
    title,
    department: String(role?.department || 'Systems').trim() || 'Systems',
    location: String(role?.location || 'Hybrid / Lab').trim() || 'Hybrid / Lab',
    type: String(role?.type || 'Full-time').trim() || 'Full-time',
    experience: String(role?.experience || '2-5 years').trim() || '2-5 years',
    summary: String(role?.summary || '').trim(),
    stack: normalizeStringList(role?.stack, ','),
    responsibilities: normalizeStringList(role?.responsibilities, /\r?\n/),
    isActive: typeof role?.isActive === 'boolean' ? role.isActive : true,
  };
}

function getSeededRoles() {
  const rawRoles = Array.isArray(careerMock?.roles) ? careerMock.roles : [];
  return rawRoles.map((role, index) => normalizeRole({ ...role, isActive: true }, index));
}

function notifyCareerRolesChanged() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(CAREER_ROLES_EVENT));
}

function readStoredRoles() {
  if (typeof window === 'undefined') {
    if (!memoryRolesCache) {
      memoryRolesCache = getSeededRoles();
    }
    return memoryRolesCache;
  }

  try {
    const raw = window.localStorage.getItem(CAREER_ROLES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const normalized = parsed.map((role, index) => normalizeRole(role, index));
        memoryRolesCache = normalized;
        return normalized;
      }
    }
  } catch {
    // Fall through to seeding if localStorage read or JSON parse fails
  }

  const seeded = getSeededRoles();
  writeStoredRoles(seeded, false);
  return seeded;
}

function writeStoredRoles(roles, emit = true) {
  const normalized = roles.map((role, index) => normalizeRole(role, index));
  memoryRolesCache = normalized;

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(CAREER_ROLES_STORAGE_KEY, JSON.stringify(normalized));
    } catch {
      // Ignore storage quota or private browsing errors; memoryRolesCache still holds state
    }
    if (emit) {
      notifyCareerRolesChanged();
    }
  }

  return normalized;
}

function createUniqueIdAndSlug(title, existingRoles) {
  const baseSlug = slugify(title) || 'career-role';
  const existingIds = new Set(existingRoles.map((r) => r.id));
  const existingSlugs = new Set(existingRoles.map((r) => r.slug));

  let candidate = baseSlug;
  let counter = 2;
  while (existingIds.has(candidate) || existingSlugs.has(candidate)) {
    candidate = `${baseSlug}-${counter}`;
    counter += 1;
  }

  return { id: candidate, slug: candidate };
}

export function getDepartments() {
  if (Array.isArray(careerMock?.departments) && careerMock.departments.length > 0) {
    return careerMock.departments;
  }
  return DEFAULT_DEPARTMENTS;
}

export function getAllRoles() {
  return readStoredRoles();
}

export function getActiveRoles() {
  return readStoredRoles().filter((role) => role.isActive !== false);
}

export function addRole(roleData = {}) {
  const current = readStoredRoles();
  const { id, slug } = createUniqueIdAndSlug(roleData.title, current);

  const newRole = normalizeRole({
    ...roleData,
    id: roleData.id || id,
    slug: roleData.slug || slug,
    isActive: typeof roleData.isActive === 'boolean' ? roleData.isActive : true,
  });

  writeStoredRoles([newRole, ...current]);
  return newRole;
}

export function updateRole(id, updates = {}) {
  const current = readStoredRoles();
  let updatedRole = null;

  const next = current.map((role) => {
    if (role.id !== id) return role;
    const nextTitle = updates.title !== undefined ? updates.title : role.title;
    const nextSlug =
      updates.slug !== undefined
        ? updates.slug
        : updates.title !== undefined && updates.title !== role.title
          ? slugify(nextTitle) || role.slug
          : role.slug;

    updatedRole = normalizeRole({
      ...role,
      ...updates,
      id: role.id,
      slug: nextSlug,
      title: nextTitle,
    });
    return updatedRole;
  });

  if (!updatedRole) return null;
  writeStoredRoles(next);
  return updatedRole;
}

export function toggleRoleActive(id) {
  const current = readStoredRoles();
  let toggledRole = null;

  const next = current.map((role) => {
    if (role.id !== id) return role;
    toggledRole = { ...role, isActive: role.isActive === false };
    return toggledRole;
  });

  if (!toggledRole) return null;
  writeStoredRoles(next);
  return toggledRole;
}

export function deleteRole(id) {
  const current = readStoredRoles();
  const next = current.filter((role) => role.id !== id);
  if (next.length === current.length) return false;
  writeStoredRoles(next);
  return true;
}

export function resetRolesToDefault() {
  const seeded = getSeededRoles();
  return writeStoredRoles(seeded);
}

export function subscribeCareerRoles(listener) {
  if (typeof window === 'undefined' || typeof listener !== 'function') {
    return () => {};
  }

  const handleCustom = () => listener(readStoredRoles());
  const handleStorage = (event) => {
    if (event.key === CAREER_ROLES_STORAGE_KEY || event.key === null) {
      listener(readStoredRoles());
    }
  };

  window.addEventListener(CAREER_ROLES_EVENT, handleCustom);
  window.addEventListener('storage', handleStorage);

  return () => {
    window.removeEventListener(CAREER_ROLES_EVENT, handleCustom);
    window.removeEventListener('storage', handleStorage);
  };
}
