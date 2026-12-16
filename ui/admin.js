/**
 * AstroLife - Admin Dashboard & Role-Based Access Control (RBAC)
 * - Users can ONLY be created, edited, deleted, and password-reset by an Admin.
 * - Role Access Type & granular feature permissions are managed strictly on the Admin side.
 */
(function (global) {
  'use strict';

  const USERS_KEY = 'astrolife_users_v1';
  const SESSION_KEY = 'astrolife_session_v1';

  const PERMISSION_DEFS = [
    { key: 'canGenerate', ta: 'ஜாதகம் கணிப்பு', en: 'Generate Horoscope' },
    { key: 'canPrintPdf', ta: 'A4 Print / PDF', en: 'Print & Export PDF' },
    { key: 'canWhatsApp', ta: 'WhatsApp பகிர்வு', en: 'WhatsApp Share & Copy' },
    { key: 'canBranding', ta: 'Header / Footer அமைப்பு', en: 'Branding Customizer' },
    { key: 'canBabyName', ta: 'குழந்தை பெயர் சூட்டுதல்', en: 'Baby Name Matching' },
    { key: 'canPorutham', ta: 'திருமணப் பொருத்தம்', en: '10-Porutham Checker' },
    { key: 'canHistory', ta: 'சேமித்த வரலாறு', en: 'Saved History' }
  ];

  const ROLE_PRESETS = {
    admin: {
      labelTa: 'நிர்வாகி (Admin)',
      en: 'Admin',
      perms: {
        canGenerate: true, canPrintPdf: true, canWhatsApp: true,
        canBranding: true, canBabyName: true, canPorutham: true, canHistory: true
      }
    },
    astrologer: {
      labelTa: 'ஜோதிடர் (Astrologer)',
      en: 'Astrologer',
      perms: {
        canGenerate: true, canPrintPdf: true, canWhatsApp: true,
        canBranding: true, canBabyName: true, canPorutham: true, canHistory: true
      }
    },
    staff: {
      labelTa: 'உதவியாளர் (Staff)',
      en: 'Staff',
      perms: {
        canGenerate: true, canPrintPdf: true, canWhatsApp: true,
        canBranding: false, canBabyName: true, canPorutham: false, canHistory: true
      }
    },
    viewer: {
      labelTa: 'பார்வையாளர் (Client Viewer)',
      en: 'Viewer',
      perms: {
        canGenerate: true, canPrintPdf: false, canWhatsApp: false,
        canBranding: false, canBabyName: true, canPorutham: false, canHistory: false
      }
    }
  };

  function hashPassword(pwd) {
    const str = 'AstroLife_Salt_2026::' + String(pwd || '');
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 'h_' + (h >>> 0).toString(16);
  }

  function seedDefaultUsers() {
    const now = Date.now();
    return [
      {
        id: 'usr_admin_1',
        username: 'admin',
        fullName: 'தலைமை நிர்வாகி (Admin)',
        passwordHash: hashPassword('Star@9900'),
        role: 'admin',
        status: 'active',
        permissions: { ...ROLE_PRESETS.admin.perms },
        createdAt: now,
        createdBy: 'system'
      }
    ];
  }

  function loadUsers() {
    try {
      const raw = localStorage.getItem(USERS_KEY);
      if (!raw) {
        const seeded = seedDefaultUsers();
        saveUsers(seeded);
        return seeded;
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        const seeded = seedDefaultUsers();
        saveUsers(seeded);
        return seeded;
      }
      return parsed;
    } catch {
      return seedDefaultUsers();
    }
  }

  function saveUsers(users) {
    try {
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
      return true;
    } catch {
      return false;
    }
  }

  function loadSession() {
    const users = loadUsers();
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) {
        // Initial default session signs into seeded admin so first visit works smoothly
        const admin = users.find((u) => u.role === 'admin' && u.status === 'active') || users[0];
        const initSess = {
          signedIn: true,
          userId: admin.id,
          username: admin.username,
          userName: admin.fullName,
          role: admin.role
        };
        saveSession(initSess);
        return initSess;
      }
      const sess = JSON.parse(raw);
      if (sess && sess.signedIn) {
        // Re-verify user still exists and is active
        const matched = users.find((u) =>
          (sess.userId && u.id === sess.userId) ||
          (sess.username && u.username.toLowerCase() === sess.username.toLowerCase())
        );
        if (!matched || matched.status !== 'active') {
          return { signedIn: false };
        }
        return {
          signedIn: true,
          userId: matched.id,
          username: matched.username,
          userName: matched.fullName,
          role: matched.role
        };
      }
      return { signedIn: false };
    } catch {
      return { signedIn: false };
    }
  }

  function saveSession(session) {
    try { localStorage.setItem(SESSION_KEY, JSON.stringify(session)); } catch {}
  }

  function authenticate(username, password) {
    const uname = String(username || '').trim().toLowerCase();
    const pwd = String(password || '');
    if (!uname || !pwd) {
      return { ok: false, errorTa: 'பயனர் பெயர் மற்றும் கடவுச்சொல் இரண்டையும் உள்ளிடவும்.' };
    }
    const users = loadUsers();
    const user = users.find((u) => u.username.toLowerCase() === uname);
    if (!user) {
      return { ok: false, errorTa: 'பயனர் இல்லை! நிர்வாகி (Admin) மட்டுமே புதிய பயனரை உருவாக்க முடியும்.' };
    }
    if (user.status !== 'active') {
      return { ok: false, errorTa: 'இந்தப் பயனர் கணக்கு முடக்கப்பட்டுள்ளது (Disabled). நிர்வாகியைத் தொடர்பு கொள்ளவும்.' };
    }
    if (user.passwordHash !== hashPassword(pwd)) {
      return { ok: false, errorTa: 'தவறான கடவுச்சொல் (Invalid Password).' };
    }

    const session = {
      signedIn: true,
      userId: user.id,
      username: user.username,
      userName: user.fullName,
      role: user.role,
      signedInAt: Date.now()
    };
    saveSession(session);
    return { ok: true, session, user };
  }

  function getActiveUser(session) {
    if (!session || !session.signedIn) return null;
    const users = loadUsers();
    return users.find((u) => u.id === session.userId || u.username === session.username) || null;
  }

  function isAdminSession(session) {
    const u = getActiveUser(session);
    return Boolean(u && u.role === 'admin' && u.status === 'active');
  }

  function getEffectivePermissions(session) {
    const u = getActiveUser(session);
    if (!u) {
      return {
        canGenerate: false, canPrintPdf: false, canWhatsApp: false,
        canBranding: false, canBabyName: false, canPorutham: false, canHistory: false
      };
    }
    if (u.role === 'admin') return { ...ROLE_PRESETS.admin.perms };
    return { ...(ROLE_PRESETS[u.role] ? ROLE_PRESETS[u.role].perms : {}), ...(u.permissions || {}) };
  }

  // Admin-only CRUD operations
  function createUser(actorSession, payload) {
    if (!isAdminSession(actorSession)) {
      return { ok: false, errorTa: 'அனுமதி மறுக்கப்பட்டது: நிர்வாகி (Admin) மட்டுமே பயனர்களை உருவாக்க முடியும்.' };
    }
    const username = String(payload.username || '').trim();
    const fullName = String(payload.fullName || '').trim();
    const password = String(payload.password || '');
    const role = ROLE_PRESETS[payload.role] ? payload.role : 'viewer';
    const status = payload.status === 'disabled' ? 'disabled' : 'active';

    if (!username || username.length < 3) return { ok: false, errorTa: 'பயனர் பெயர் (Username) குறைந்தது 3 எழுத்துக்கள் இருக்க வேண்டும்.' };
    if (!fullName) return { ok: false, errorTa: 'முழுப் பெயரை உள்ளிடவும்.' };
    if (!password || password.length < 4) return { ok: false, errorTa: 'கடவுச்சொல் குறைந்தது 4 எழுத்துக்கள் இருக்க வேண்டும்.' };

    const users = loadUsers();
    if (users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
      return { ok: false, errorTa: `"${username}" ஏற்கனவே உள்ளது. வேறு பயனர் பெயர் இடவும்.` };
    }

    const newUser = {
      id: 'usr_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      username,
      fullName,
      passwordHash: hashPassword(password),
      role,
      status,
      permissions: payload.permissions || { ...ROLE_PRESETS[role].perms },
      createdAt: Date.now(),
      createdBy: actorSession.username
    };
    users.push(newUser);
    saveUsers(users);
    return { ok: true, user: newUser };
  }

  function updateUser(actorSession, userId, updates) {
    if (!isAdminSession(actorSession)) {
      return { ok: false, errorTa: 'அனுமதி மறுக்கப்பட்டது: நிர்வாகி (Admin) மட்டுமே மாற்ற முடியும்.' };
    }
    const users = loadUsers();
    const idx = users.findIndex((u) => u.id === userId);
    if (idx === -1) return { ok: false, errorTa: 'பயனர் கிடைக்கவில்லை.' };

    const target = users[idx];
    const nextRole = ROLE_PRESETS[updates.role] ? updates.role : target.role;
    const nextStatus = updates.status === 'disabled' ? 'disabled' : 'active';

    // Safeguard: keep at least 1 active admin
    if (target.role === 'admin' && (nextRole !== 'admin' || nextStatus !== 'active')) {
      const otherActiveAdmins = users.filter((u) => u.id !== userId && u.role === 'admin' && u.status === 'active');
      if (otherActiveAdmins.length === 0) {
        return { ok: false, errorTa: 'குறைந்தது ஒரு Active Admin கணக்காவது இருக்க வேண்டும்.' };
      }
    }

    users[idx] = {
      ...target,
      fullName: String(updates.fullName || target.fullName).trim(),
      role: nextRole,
      status: nextStatus,
      permissions: updates.permissions || target.permissions,
      updatedAt: Date.now()
    };
    saveUsers(users);
    return { ok: true, user: users[idx] };
  }

  function resetUserPassword(actorSession, userId, newPassword) {
    if (!isAdminSession(actorSession)) {
      return { ok: false, errorTa: 'அனுமதி மறுக்கப்பட்டது: நிர்வாகி (Admin) மட்டுமே கடவுச்சொல் மாற்ற முடியும்.' };
    }
    const pwd = String(newPassword || '');
    if (pwd.length < 4) return { ok: false, errorTa: 'புதிய கடவுச்சொல் குறைந்தது 4 எழுத்துக்கள் இருக்க வேண்டும்.' };

    const users = loadUsers();
    const idx = users.findIndex((u) => u.id === userId);
    if (idx === -1) return { ok: false, errorTa: 'பயனர் கிடைக்கவில்லை.' };

    users[idx] = { ...users[idx], passwordHash: hashPassword(pwd), updatedAt: Date.now() };
    saveUsers(users);
    return { ok: true, user: users[idx] };
  }

  function deleteUser(actorSession, userId) {
    if (!isAdminSession(actorSession)) {
      return { ok: false, errorTa: 'அனுமதி மறுக்கப்பட்டது: நிர்வாகி (Admin) மட்டுமே நீக்க முடியும்.' };
    }
    if (actorSession.userId === userId) {
      return { ok: false, errorTa: 'தற்போது உள்நுழைந்துள்ள உங்கள் கணக்கை நீக்க முடியாது.' };
    }
    const users = loadUsers();
    const target = users.find((u) => u.id === userId);
    if (!target) return { ok: false, errorTa: 'பயனர் கிடைக்கவில்லை.' };

    if (target.role === 'admin') {
      const otherAdmins = users.filter((u) => u.id !== userId && u.role === 'admin' && u.status === 'active');
      if (otherAdmins.length === 0) {
        return { ok: false, errorTa: 'கடைசி Admin கணக்கை நீக்க முடியாது.' };
      }
    }

    const filtered = users.filter((u) => u.id !== userId);
    saveUsers(filtered);
    return { ok: true };
  }

  global.AstroAdmin = {
    PERMISSION_DEFS,
    ROLE_PRESETS,
    loadUsers,
    loadSession,
    saveSession,
    authenticate,
    getActiveUser,
    isAdminSession,
    getEffectivePermissions,
    createUser,
    updateUser,
    resetUserPassword,
    deleteUser
  };
})(window);
