async function api(url, method = 'GET', body) {
  const res = await fetch(`/api/posts${url}`, {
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

function el(tag, text, onClick) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (onClick) node.onclick = onClick;
  return node;
}

async function act(url, method, body) {
  if (await api(url, method, body)) loadPosts();
}

async function loadPosts() {
  const onProfile = location.pathname.endsWith('profile.html');
  const profileId = new URLSearchParams(location.search).get('id') || 'me';
  const posts = await api(onProfile ? `?author=${profileId}` : '');
  if (!Array.isArray(posts)) return;

  const box = document.getElementById('posts');
  box.replaceChildren(...posts.map(p => {
    const card = el('div', '');
    card.className = 'card';
    const name = el('a', p.author);
    name.href = `profile.html?id=${p.authorId}`;
    card.append(name, el('p', p.text),
      el('button', `${p.liked ? 'Unlike' : 'Like'} (${p.likes})`, () => act(`/${p._id}/like`, 'POST')));
    if (p.mine) card.append(el('button', 'Delete', () => act(`/${p._id}`, 'DELETE')));
    p.comments.forEach(c => card.append(el('p', `${c.author}: ${c.text}`)));

    const input = el('input', '');
    input.placeholder = 'Write a comment';
    card.append(input, el('button', 'Comment',
      () => act(`/${p._id}/comments`, 'POST', { text: input.value })));
    return card;
  }));
  if (!posts.length) box.textContent = 'No posts yet';
}

const postButton = document.getElementById('postButton');
if (postButton) postButton.onclick = async () => {
  const text = document.getElementById('text');
  if (await api('', 'POST', { text: text.value })) {
    text.value = '';
    showToast('Post published');
    loadPosts();
  }
};

loadPosts();