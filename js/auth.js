import { getSupabase, isSupabaseConfigured } from './supabase-client.js';

const SESSION_KEY = 'alforsan_session';

export function getDashboardUrl(role) {
  switch (role) {
    case 'admin': return 'dashboard/admin.html';
    case 'dealer': return 'dashboard/dealer.html';
    case 'seller': return 'dashboard/seller.html';
    default: return 'dashboard/buyer.html';
  }
}

export function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
  } catch {
    return null;
  }
}

export function saveSession(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

export async function signOut() {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    await supabase?.auth.signOut();
  }
  localStorage.removeItem(SESSION_KEY);
}

export async function registerUser({
  fullName,
  email,
  password,
  phone,
  role,
  companyName,
  tradeLicence,
  nationality,
  residenceCountry,
  idType,
  passportImage,
  idFrontImage,
  idBackImage,
}) {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          phone,
          role,
          company_name: companyName || null,
          nationality: nationality || null,
          residence_country: residenceCountry || null,
          id_type: idType || null,
        },
      },
    });
    if (error) throw error;

    if (data.user?.id && data.session) {
      const identityFiles = idType === 'passport'
        ? [{ file: passportImage, suffix: 'passport' }]
        : [{ file: idFrontImage, suffix: 'front' }, { file: idBackImage, suffix: 'back' }];

      for (const item of identityFiles) {
        if (!item.file) continue;
        const extension = item.file.name.split('.').pop()?.toLowerCase() || 'jpg';
        await supabase.storage
          .from('private-documents')
          .upload(`${data.user.id}/${item.suffix}.${extension}`, item.file, {
            upsert: true,
            contentType: item.file.type,
          });
      }
    }

    await supabase.from('profiles').update({
      country: residenceCountry || null,
      nationality: nationality || null,
      residence_country: residenceCountry || null,
      id_type: idType || null,
      id_front_path: idType === 'passport'
        ? null
        : data.user?.id ? `${data.user.id}/front.${idFrontImage?.name.split('.').pop()?.toLowerCase() || 'jpg'}` : null,
      id_back_path: idType === 'passport'
        ? null
        : data.user?.id ? `${data.user.id}/back.${idBackImage?.name.split('.').pop()?.toLowerCase() || 'jpg'}` : null,
      passport_path: idType === 'passport' && data.user?.id
        ? `${data.user.id}/passport.${passportImage?.name.split('.').pop()?.toLowerCase() || 'jpg'}`
        : null,
    }).eq('id', data.user?.id);

    const user = {
      id: data.user?.id,
      fullName,
      email,
      phone,
      role,
      companyName: companyName || '',
      tradeLicence: tradeLicence || '',
      nationality: nationality || '',
      residenceCountry: residenceCountry || '',
      idType: idType || '',
      verificationStatus: role === 'dealer' ? 'pending' : 'verified',
    };
    saveSession(user);
    return user;
  }

  // Demo Mode Fallback
  const user = {
    id: `USR-${Date.now()}`,
    fullName,
    email,
    phone,
    role,
    companyName: companyName || '',
    tradeLicence: tradeLicence || '',
    nationality: nationality || '',
    residenceCountry: residenceCountry || '',
    idType: idType || '',
    idDocumentName: idType === 'passport'
      ? passportImage?.name || ''
      : idFrontImage?.name && idBackImage?.name
        ? `${idFrontImage.name} | ${idBackImage.name}`
        : '',
    verificationStatus: role === 'dealer' ? 'pending' : 'verified',
    createdAt: new Date().toISOString(),
  };
  saveSession(user);
  return user;
}

export async function loginUser({ email, password, role }) {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;

    const { data: roleRows } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', data.user.id);

    const approvedRoles = (roleRows || []).map((row) => row.role);
    const metadataRole = data.user.user_metadata?.role;
    const allowedRoles = new Set(['buyer', 'seller', 'dealer']);
    let approvedRole = approvedRoles.includes('admin')
      ? 'admin'
      : approvedRoles.find((item) => allowedRoles.has(item))
        || (allowedRoles.has(metadataRole) ? metadataRole : null)
        || (allowedRoles.has(role) ? role : 'buyer');

    const user = {
      id: data.user.id,
      fullName: data.user.user_metadata?.full_name || email.split('@')[0],
      email: data.user.email,
      role: approvedRole,
    };
    saveSession(user);
    return user;
  }

  // Demo Mode Fallback
  const existing = getCurrentUser();
  const demoRole = ['buyer', 'seller', 'dealer'].includes(role)
    ? role
    : ['buyer', 'seller', 'dealer'].includes(existing?.role)
      ? existing.role
      : 'buyer';
  const user = {
    id: existing?.id || `USR-${Date.now()}`,
    fullName: existing?.email === email ? existing.fullName : email.split('@')[0],
    email,
    role: demoRole,
    companyName: existing?.companyName || '',
    verificationStatus: existing?.verificationStatus || 'verified',
  };
  saveSession(user);
  return user;
}