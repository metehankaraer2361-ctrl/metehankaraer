require('dotenv').config();
const express = require('express');
const path = require('node:path');
const { MongoClient, ObjectId } = require('mongodb');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
const client = new MongoClient(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017', {
  serverSelectionTimeoutMS: 5000
});
let students;

// Yalnızca beklenen alanları kabul et ve doğrula.
function validate(body) {
  const { ad, soyad, numara, bolum } = body || {};
  if (![ad, soyad, numara, bolum].every(x => typeof x === 'string' && x.trim() && x.length <= 100)) {
    throw Object.assign(new Error('Tüm alanları doğru doldurun.'), { status: 400 });
  }
  return { ad: ad.trim(), soyad: soyad.trim(), numara: numara.trim(), bolum: bolum.trim() };
}
function id(value) {
  if (!/^[a-f0-9]{24}$/i.test(value)) throw Object.assign(new Error('Geçersiz kayıt kimliği.'), { status: 400 });
  return new ObjectId(value);
}
const route = fn => (req, res, next) => Promise.resolve(fn(req, res)).catch(next);

// READ: Öğrencileri listele
app.get('/api/ogrenciler', route(async (req, res) => {
  res.json(await students.find().sort({ ad: 1 }).toArray());
}));
// CREATE: Öğrenci ekle
app.post('/api/ogrenciler', route(async (req, res) => {
  const student = validate(req.body);
  const result = await students.insertOne(student);
  res.status(201).json({ ...student, _id: result.insertedId });
}));
// UPDATE: Öğrenci güncelle
app.put('/api/ogrenciler/:id', route(async (req, res) => {
  const result = await students.updateOne({ _id: id(req.params.id) }, { $set: validate(req.body) });
  if (!result.matchedCount) return res.status(404).json({ mesaj: 'Kayıt bulunamadı.' });
  res.json({ mesaj: 'Öğrenci güncellendi.' });
}));
// DELETE: Öğrenci sil
app.delete('/api/ogrenciler/:id', route(async (req, res) => {
  const result = await students.deleteOne({ _id: id(req.params.id) });
  if (!result.deletedCount) return res.status(404).json({ mesaj: 'Kayıt bulunamadı.' });
  res.json({ mesaj: 'Öğrenci silindi.' });
}));
app.use((err, req, res, next) => {
  if (err.code === 11000) return res.status(409).json({ mesaj: 'Bu öğrenci numarası zaten kayıtlı.' });
  res.status(err.status || 500).json({ mesaj: err.status ? err.message : 'Sunucu hatası.' });
});
async function start() {
  await client.connect();
  students = client.db('okul').collection('ogrenciler');
  await students.createIndex({ numara: 1 }, { unique: true });
  const port = Number(process.env.PORT || 3000);
  app.listen(port, '127.0.0.1', () => console.log('Uygulama: http://localhost:' + port));
}
start().catch(async err => {
  console.error('MongoDB başlatılamadı. Hizmetin açık olduğunu ve bağlantı ayarını kontrol edin.', err.name);
  await client.close();
  process.exit(1);
});
