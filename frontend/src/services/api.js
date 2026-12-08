const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
export async function api(path, options={}) {
  const token = localStorage.getItem('token');
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers:{'Content-Type':'application/json', ...(token?{Authorization:`Bearer ${token}`}:{ }), ...(options.headers||{})}
  });
  const data = await response.json().catch(()=>({message:'Invalid server response'}));
  if (!response.ok) { const error = new Error(data.message || 'Request failed'); error.status=response.status; throw error; }
  return data;
}
