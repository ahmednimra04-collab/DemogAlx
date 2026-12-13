const authUser = localStorage.getItem('auth');
const user = JSON.parse(authUser);

export const account = {
  displayName: user?.displayName || 'Admin', // Use the displayName from localStorage, default to "Admin" if not available
  email: user?.email || 'admin@example.com',
  photoURL: user?.image || '',
};
