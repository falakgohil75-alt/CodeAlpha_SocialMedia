const userId = new URLSearchParams(location.search).get('id') || 'me';

async function userApi(url, method = 'GET', body) {
  const res = await fetch(`/api/users${url}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`
    },
    body: body && JSON.stringify(body)
  });
  if (res.status === 401) return location.href = 'login.html';
  const data = await res.json();
  if (!res.ok) return showToast(data.message);
  return data;
}

async function loadProfile() {
  const user = await userApi(`/${userId}`);
  if (!user) return;

  const box = document.getElementById('profile'); 
   box.replaceChildren(el('h1', user.name), el('p', user.bio || 'No bio yet'),
    followLists(user));

  if (user.isMe) {
    const input = el('input', '');
    input.placeholder = 'Write your bio';
    input.value = user.bio;
    box.append(input, el('button', 'Save bio', async () => {
      if (await userApi('/me', 'PUT', { bio: input.value })) loadProfile();
    }));
  } else {
    box.append(el('button', user.isFollowing ? 'Unfollow' : 'Follow', async () => {
      if (await userApi(`/${userId}/follow`, 'POST')) loadProfile();
    }));
  }
}

async function loadPeople() {
  const people = await userApi('');
  if (!Array.isArray(people)) return;
  document.getElementById('people').replaceChildren(...people.map(p => {
    const link = el('a', p.name);
    link.href = `profile.html?id=${p._id}`;
    const row = el('p', '');
    row.append(link);
    return row;
  }));
}
function userRow(p) {
  const link = el('a', p.name);
  link.href = `profile.html?id=${p._id}`;
  const row = el('p', '');
  row.append(link);
  return row;
}

function followLists(user) {
  const wrap = el('div', '');
  const list = el('div', '');
  let open = '';

  const tab = (label, people) => el('button', `${label}: ${people.length}`, () => {
    open = open === label ? '' : label;
    list.replaceChildren();
    if (!open) return;
    list.append(el('h3', label), ...people.map(userRow));
    if (!people.length) list.append(el('p', 'No one yet'));
  });

  wrap.append(tab('Followers', user.followers), tab('Following', user.following), list);
  return wrap;
}
loadProfile();
loadPeople();