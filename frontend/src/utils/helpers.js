export const CATEGORIES = ['Web Development', 'Data Science', 'Mobile Development', 'Design', 'Business', 'Other'];
export const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

// Turn any Axios error into a sentence the user can understand
export const getErrorMessage = (err) => {
  if (err.response?.data?.message) return err.response.data.message;
  if (err.code === 'ECONNABORTED') return 'The server took too long to respond. Please try again.';
  if (err.request && !err.response) return 'Cannot reach the server. Check that the backend is running.';
  return err.message || 'Something went wrong';
};

export const formatPrice = (price) => (Number(price) === 0 ? 'Free' : `$${Number(price).toFixed(2)}`);

const GRADIENTS = {
  'Web Development': ['#4f46e5', '#06b6d4'],
  'Data Science': ['#059669', '#84cc16'],
  'Mobile Development': ['#db2777', '#f97316'],
  Design: ['#9333ea', '#ec4899'],
  Business: ['#0f766e', '#0ea5e9'],
  Other: ['#475569', '#94a3b8'],
};
export const categoryGradient = (category) => {
  const [a, b] = GRADIENTS[category] || GRADIENTS.Other;
  return `linear-gradient(135deg, ${a}, ${b})`;
};

export const initials = (text = '') =>
  text.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');

export const totalMinutes = (lessons = []) => lessons.reduce((sum, l) => sum + (l.duration || 0), 0);

export const dashboardPath = (role) => `/dashboard/${role}`;
