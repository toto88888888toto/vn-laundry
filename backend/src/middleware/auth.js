import { getUserFromToken, supabaseAdmin } from '../config/supabase.js';

// Extract the bearer token from the Authorization header.
function bearer(req) {
  const h = req.headers.authorization || '';
  return h.startsWith('Bearer ') ? h.slice(7) : null;
}

// Require a signed-in user (customer or admin).
export async function requireAuth(req, res, next) {
  const user = await getUserFromToken(bearer(req));
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  req.user = user;
  next();
}

// Require one of the given admin roles. Roles live in the user_roles table.
export function requireRole(...roles) {
  return async (req, res, next) => {
    const user = await getUserFromToken(bearer(req));
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    const { data } = await supabaseAdmin
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id);

    const userRoles = (data || []).map((r) => r.role);
    if (!userRoles.some((r) => roles.includes(r))) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    req.user = user;
    req.roles = userRoles;
    next();
  };
}
