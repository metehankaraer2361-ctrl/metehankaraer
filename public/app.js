const form = document.querySelector('#form');
const rows = document.querySelector('#rows');
const message = document.querySelector('#message');
const cancel = document.querySelector('#cancel');
const title = document.querySelector('#formTitle');
const save = document.querySelector('#save');
let editing = null;

async function request(path = '', options = {}) {
  const response = await fetch('/api/ogrenciler' + path, {
    ...options, headers: { 'Content-Type': 'application/json' }
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.mesaj || 'İşlem başarısız.');
  return data;
}
function reset() {
  editing = null; form.reset(); title.textContent = 'Yeni öğrenci ekle';
  save.textContent = 'Öğrenci ekle'; cancel.hidden = true;
}
async function load() {
  const students = await request();
  rows.replaceChildren();
  document.querySelector('#count').textContent = students.length + ' kayıt';
  for (const student of students) {
    const tr = document.createElement('tr');
    for (const value of [student.numara, student.ad + ' ' + student.soyad, student.bolum]) {
      const td = document.createElement('td'); td.textContent = value; tr.append(td);
    }
    const actions = document.createElement('td');
    const edit = document.createElement('button');
    edit.textContent = 'Düzenle'; edit.className = 'edit';
    edit.onclick = () => {
      editing = student._id;
      for (const key of ['ad','soyad','numara','bolum']) form.elements[key].value = student[key];
      title.textContent = 'Öğrenci güncelle'; save.textContent = 'Güncelle';
      cancel.hidden = false; form.elements.ad.focus();
    };
    const del = document.createElement('button');
    del.textContent = 'Sil'; del.className = 'delete';
    del.onclick = async () => {
      if (!confirm('Bu öğrenci silinsin mi?')) return;
      try {
        await request('/' + student._id, { method: 'DELETE' });
        if (editing === student._id) reset();
        await load(); message.textContent = 'Öğrenci silindi.';
      } catch (error) { message.textContent = error.message; }
    };
    actions.append(edit, del); tr.append(actions); rows.append(tr);
  }
  if (!students.length) {
    const tr = document.createElement('tr'); const td = document.createElement('td');
    td.colSpan = 4; td.textContent = 'Henüz kayıt yok. İlk öğrenciyi ekleyin.'; tr.append(td); rows.append(tr);
  }
}
form.addEventListener('submit', async event => {
  event.preventDefault();
  save.disabled = true;
  try {
    const updating = Boolean(editing);
    await request(updating ? '/' + editing : '', {
      method: updating ? 'PUT' : 'POST',
      body: JSON.stringify(Object.fromEntries(new FormData(form)))
    });
    reset(); await load(); message.textContent = updating ? 'Öğrenci güncellendi.' : 'Öğrenci eklendi.';
  } catch (error) { message.textContent = error.message; }
  finally { save.disabled = false; }
});
cancel.onclick = reset;
load().catch(error => { message.textContent = error.message; });
