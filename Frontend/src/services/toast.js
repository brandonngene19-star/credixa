export const showToast = (message, type = 'success', duration = 4000) => {
  // Create toast element
  const toast = document.createElement('div');
  toast.className = `
    fixed bottom-6 right-6 px-6 py-4 rounded-lg shadow-lg
    text-white font-medium animate-fadeIn
    ${
      type === 'success'
        ? 'bg-green-500'
        : type === 'error'
        ? 'bg-red-500'
        : type === 'warning'
        ? 'bg-yellow-500'
        : 'bg-blue-500'
    }
    z-50
  `;
  toast.textContent = message;

  // Get or create container
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }

  container.appendChild(toast);

  // Remove toast after duration
  setTimeout(() => {
    toast.classList.add('animate-fadeOut');
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, duration);

  return toast;
};

export default showToast;
