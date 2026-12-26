import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;

/**
 * Fetch rows from a Supabase table. Returns null if unconfigured or errored.
 */
export async function fetchRemoteTable(table, orderCol = 'created_at', ascending = false) {
  if (!supabase) return null;
  try {
    let query = supabase.from(table).select('*');
    if (orderCol) query = query.order(orderCol, { ascending });
    const { data, error } = await query;
    if (error) {
      console.warn(`[Supabase] Failed fetching ${table}:`, error.message);
      return null;
    }
    return data;
  } catch (err) {
    console.warn(`[Supabase] Network error on ${table}:`, err);
    return null;
  }
}

export async function insertRemoteRow(table, payload) {
  if (!supabase) return { data: null, error: null };
  try {
    return await supabase.from(table).insert(payload).select().single();
  } catch (err) {
    return { data: null, error: err };
  }
}

export async function deleteRemoteRow(table, id) {
  if (!supabase) return { error: null };
  try {
    return await supabase.from(table).delete().eq('id', id);
  } catch (err) {
    return { error: err };
  }
}

/* ============================================================================
 * Row Mappers (DB snake_case <-> Frontend camelCase)
 * ============================================================================ */

export function mapVideoFromDB(r) {
  return {
    id: r.id,
    title: r.title,
    category: r.category || 'Latest Updates',
    duration: r.duration || '05:00',
    views: r.views_count ? `${r.views_count}` : 'Live',
    author: r.author || 'Traffic Rakshak',
    is3D: Boolean(r.is_3d),
    isFeatured: Boolean(r.is_featured),
    url: r.video_url,
    thumbnail: r.thumbnail_url || '',
    description: r.description || '',
    createdAt: r.created_at ? String(r.created_at).slice(0, 10) : '',
  };
}

export function mapVideoToDB(v) {
  return {
    title: v.title,
    category: v.category,
    duration: v.duration,
    author: v.author,
    is_3d: Boolean(v.is3D),
    is_featured: Boolean(v.isFeatured),
    video_url: v.url,
    thumbnail_url: v.thumbnail || null,
    description: v.description || null,
  };
}

export function mapPdfFromDB(r) {
  return {
    id: r.id,
    title: r.title,
    subtitle: r.subtitle || '',
    category: r.category || 'Official Guide',
    author: r.author || 'Traffic Rakshak',
    coverColor: r.cover_color || 'from-blue-600 to-indigo-900',
    pdfUrl: r.pdf_url || '',
    totalPages: Array.isArray(r.pages) ? r.pages.length || 1 : 1,
    description: r.description || '',
    pages: Array.isArray(r.pages) && r.pages.length > 0 ? r.pages : [],
  };
}

export function mapPdfToDB(b) {
  return {
    title: b.title,
    subtitle: b.subtitle || '',
    category: b.category,
    author: b.author,
    cover_color: b.coverColor || 'from-blue-600 to-indigo-900',
    pdf_url: b.pdfUrl || null,
    description: b.description || '',
    pages: b.pages || [],
  };
}

export function mapNoticeFromDB(r) {
  return {
    id: r.id,
    type: r.notice_type || 'case-study',
    state: r.state || 'All India',
    location: r.location || '',
    severity: r.severity || 'Info',
    date: r.published_date || String(r.created_at || '').slice(0, 10),
    title: r.title,
    summary: r.summary,
    lesson: r.safety_lesson || '',
    animationType: r.animation_type || 'fog-collision',
    imageUrl: r.image_url || '',
    videoUrl: r.video_url || '',
  };
}

export function mapNoticeToDB(n) {
  return {
    notice_type: n.type || 'case-study',
    state: n.state || 'All India',
    location: n.location || '',
    severity: n.severity || 'High',
    title: n.title,
    summary: n.summary,
    safety_lesson: n.lesson || '',
    animation_type: n.animationType || 'fog-collision',
    image_url: n.imageUrl || null,
    video_url: n.videoUrl || null,
  };
}

export function mapMapFromDB(r) {
  return {
    id: r.id,
    stateCode: r.state_code,
    name: r.state_name,
    sizeMB: r.pack_size_mb || 25,
    mapPackUrl: r.map_pack_url || '',
    highways: Array.isArray(r.highways) ? r.highways : [],
    cities: Array.isArray(r.cities) ? r.cities : [],
  };
}

export function mapMapToDB(m) {
  return {
    state_code: m.stateCode,
    state_name: m.name,
    pack_size_mb: m.sizeMB || 25,
    map_pack_url: m.mapPackUrl || null,
    highways: m.highways || [],
    cities: m.cities || [],
  };
}

export function mapPostFromDB(r) {
  return {
    id: r.id,
    author: r.author_name,
    avatar: r.author_avatar || `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(r.author_name || 'User')}`,
    location: r.location || 'India',
    message: r.message,
    link: r.link_url || '',
    image: r.image_url || '',
    likes: r.likes_count || 0,
    time: r.created_at ? new Date(r.created_at).toLocaleDateString() : 'Just now',
  };
}

export function mapChatFromDB(r) {
  return {
    id: r.id,
    sender: r.sender_name,
    text: r.message,
    time: r.created_at ? new Date(r.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Now',
    isBot: Boolean(r.is_bot),
  };
}

function dataUrlToBlob(dataUrl) {
  const [header, base64] = String(dataUrl).split(',');
  const mime = header?.match(/:(.*?);/)?.[1] || 'image/jpeg';
  const binary = atob(base64 || '');
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

export async function uploadCompressedAvatar(userId, blobOrDataUrl) {
  if (!supabase || !userId || !blobOrDataUrl) return { publicUrl: '', error: 'Missing args' };
  try {
    const fileBlob =
      blobOrDataUrl instanceof Blob
        ? blobOrDataUrl
        : String(blobOrDataUrl).startsWith('data:')
        ? dataUrlToBlob(blobOrDataUrl)
        : null;
    if (!fileBlob) return { publicUrl: '', error: 'Invalid blob' };

    const filePath = `${userId}/avatar.jpg`;
    const { error: upErr } = await supabase.storage
      .from('avatars')
      .upload(filePath, fileBlob, {
        upsert: true,
        contentType: 'image/jpeg',
        cacheControl: '3600',
      });
    if (upErr) return { publicUrl: '', error: upErr.message };

    const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
    const sep = data?.publicUrl?.includes('?') ? '&' : '?';
    return { publicUrl: `${data.publicUrl}${sep}v=${Date.now()}`, error: null };
  } catch (err) {
    return { publicUrl: '', error: err?.message || 'Avatar upload failed' };
  }
}

export async function fetchUserProfileFromCloud(authUser) {
  if (!supabase || !authUser?.id) return null;
  const meta = authUser.user_metadata || {};
  const fallbackAvatar = `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(
    authUser.email || authUser.id
  )}`;

  try {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .single();

    return {
      name: data?.full_name || meta.full_name || (authUser.email || 'User').split('@')[0],
      phone: data?.phone || meta.phone || '',
      email: data?.email || authUser.email || '',
      state: data?.state || meta.state || 'Uttar Pradesh',
      district: data?.district || meta.district || 'Mirzapur',
      city: data?.city_village || meta.city || '',
      pincode: data?.pincode || meta.pincode || '',
      avatar: data?.avatar_url || meta.avatar_url || fallbackAvatar,
    };
  } catch {
    return {
      name: meta.full_name || (authUser.email || 'User').split('@')[0],
      phone: meta.phone || '',
      email: authUser.email || '',
      state: meta.state || 'Uttar Pradesh',
      district: meta.district || 'Mirzapur',
      city: meta.city || '',
      pincode: meta.pincode || '',
      avatar: meta.avatar_url || fallbackAvatar,
    };
  }
}

export async function syncUserProfileToCloud(profile, avatarBlob = null) {
  if (!supabase) return { savedToCloud: false, storageMode: 'none', profile, error: 'Supabase not configured' };

  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user;
  if (!user?.id) {
    return {
      savedToCloud: false,
      storageMode: 'unauthenticated',
      profile,
      error: 'Login required to save photo on Supabase server.',
    };
  }

  let finalAvatar = profile.avatar || '';
  let storageMode = 'existing-url';

  if (avatarBlob || String(profile.avatar || '').startsWith('data:image/')) {
    const { publicUrl, error: storageErr } = await uploadCompressedAvatar(
      user.id,
      avatarBlob || profile.avatar
    );
    if (publicUrl) {
      finalAvatar = publicUrl;
      storageMode = 'storage-bucket';
    } else {
      storageMode = 'profiles-db';
      console.warn('[Avatar Storage fallback to profiles DB]:', storageErr);
    }
  }

  const nextProfile = { ...profile, email: profile.email || user.email || '', avatar: finalAvatar };

  const { error: dbErr } = await supabase.from('profiles').upsert(
    {
      id: user.id,
      email: nextProfile.email,
      full_name: nextProfile.name,
      phone: nextProfile.phone || null,
      state: nextProfile.state || null,
      district: nextProfile.district || null,
      city_village: nextProfile.city || null,
      pincode: nextProfile.pincode || null,
      avatar_url: finalAvatar || null,
    },
    { onConflict: 'id' }
  );

  await supabase.auth
    .updateUser({
      data: {
        full_name: nextProfile.name,
        phone: nextProfile.phone,
        state: nextProfile.state,
        district: nextProfile.district,
        city: nextProfile.city,
        pincode: nextProfile.pincode,
        avatar_url: finalAvatar,
      },
    })
    .catch(() => {});

  if (dbErr) {
    return { savedToCloud: false, storageMode, profile: nextProfile, error: dbErr.message };
  }
  return { savedToCloud: true, storageMode, profile: nextProfile, error: null };
}
