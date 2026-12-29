const form = document.getElementById('form');
if (form) {
  form.onsubmit = async (e) => {
    e.preventDefault();
    const { username, email, password } = form.elements;
    const res = await fetch(`/api/auth/${e.submitter.value}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: username.value, email: email.value, password: password.value })
    });
    const data = await res.json();
    if (!res.ok) return document.getElementById('message').textContent = data.message;
    localStorage.setItem('token', data.token);
    localStorage.setItem('userName', data.name);
    location.href = 'index.html';
  };
}

const authLink = document.getElementById('authLink');
if (authLink && localStorage.getItem('token')) {
  authLink.textContent = `Logout (${localStorage.getItem('userName')})`;
  authLink.onclick = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userName');
  };
}