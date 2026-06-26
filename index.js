const express = require('express');
const { engine } = require('express-handlebars');
const { Sequelize, DataTypes } = require('sequelize');

const app = express();


// EXERCÍCIO 1
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: './database.sqlite',
  logging: false 
});

sequelize.authenticate()
  .then(() => console.log('Conexão ok'))
  .catch((err) => console.error('Erro conexão:', err));

app.engine('handlebars', engine({ defaultLayout: false }));
app.set('view engine', 'handlebars');
app.set('views', './views');

app.use(express.urlencoded({ extended: true }));
app.use(express.json());


// EXERCÍCIO 2

const Produto = sequelize.define('Produto', {
  nome: { type: DataTypes.STRING, allowNull: false },
  preco: { type: DataTypes.FLOAT, allowNull: false }
});


// EXERCÍCIO 3

const Usuario = sequelize.define('Usuario', {
  nome: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false },
  idade: { type: DataTypes.INTEGER, allowNull: false }
});


// EXERCÍCIO 14

const Video = sequelize.define('Video', {
  titulo: { type: DataTypes.STRING, allowNull: false },
  url: { type: DataTypes.STRING, allowNull: false },
  autor: { type: DataTypes.STRING, allowNull: false },
  curtidas: { type: DataTypes.INTEGER, defaultValue: 0 }
});


// EXERCÍCIO 4

app.get('/exercicio4', async (req, res) => {
  try {
    await Produto.create({ nome: 'Notebook', preco: 3500.00 });
    await Produto.create({ nome: 'Mouse Wireless', preco: 89.90 });
    await Produto.create({ nome: 'Teclado Mecânico', preco: 250.00 });
    const produtos = await Produto.findAll();
    console.log(produtos);
    res.send('Produtos criados com sucesso.');
  } catch (err) { res.status(500).send('Erro.'); }
});

// EXERCÍCIO 5: Rota de teste CRUD FindByPk

app.get('/exercicio5', async (req, res) => {
  try {
    const produto = await Produto.findByPk(1);
    if (produto) {
      console.log(`${produto.nome} - R$ ${produto.preco}`);
      res.send('Produto localizado.');
    } else { res.send('Não encontrado.'); }
  } catch (err) { res.status(500).send('Erro.'); }
});

// EXERCÍCIO 6

app.get('/exercicio6', async (req, res) => {
  try {
    const produto = await Produto.findByPk(1);
    if (produto) {
      produto.preco = 3800.00;
      await produto.save();
      res.send('Preço atualizado.');
    } else { res.send('Não encontrado.'); }
  } catch (err) { res.status(500).send('Erro.'); }
});

// EXERCÍCIO 7

app.get('/exercicio7', async (req, res) => {
  try {
    const produto = await Produto.findByPk(2);
    if (produto) await produto.destroy();
    const produtos = await Produto.findAll();
    console.log(produtos);
    res.send('Removido com sucesso.');
  } catch (err) { res.status(500).send('Erro.'); }
});


// EXERCÍCIO 8

app.get('/produtos', async (req, res) => {
  const produtos = await Produto.findAll();
  res.json(produtos);
});

// EXERCÍCIO 9

app.post('/produtos', async (req, res) => {
  const { nome, preco } = req.body;
  const novo = await Produto.create({ nome, preco });
  res.status(201).json(novo);
});

// EXERCÍCIO 10

app.delete('/produtos/:id', async (req, res) => {
  await Produto.destroy({ where: { id: req.params.id } });
  res.send('Removido.');
});

// EXERCÍCIO 11

app.get('/usuarios', async (req, res) => {
  const usuarios = await Usuario.findAll({ raw: true });
  res.render('usuarios', { usuarios });
});


app.get('/usuarios/novo', (req, res) => res.render('cadastrarUsuario'));

// EXERCÍCIO 12

app.post('/usuarios', async (req, res) => {
  const { nome, email, idade } = req.body;
  await Usuario.create({ nome, email, idade: parseInt(idade) });
  res.redirect('/usuarios');
});

// EXERCÍCIO 13

app.post('/usuarios/deletar/:id', async (req, res) => {
  await Usuario.destroy({ where: { id: req.params.id } });
  res.redirect('/usuarios');
});


// EXERCÍCIO 14

app.get('/videos', async (req, res) => {
  const videos = await Video.findAll({ raw: true });
  res.render('videos-listar', { videos });
});

app.get('/videos/novo', (req, res) => res.render('videos-criar'));


app.post('/videos', async (req, res) => {
  const { titulo, url, autor } = req.body;
  await Video.create({ titulo, url, autor });
  res.redirect('/videos');
});

app.get('/videos/editar/:id', async (req, res) => {
  const video = await Video.findByPk(req.params.id, { raw: true });
  res.render('videos-editar', { video });
});

app.post('/videos/editar/:id', async (req, res) => {
  const { titulo, url, autor, curtidas } = req.body;
  await Video.update({ titulo, url, autor, curtidas: parseInt(curtidas) }, { where: { id: req.params.id } });
  res.redirect('/videos');
});

app.post('/videos/deletar/:id', async (req, res) => {
  await Video.destroy({ where: { id: req.params.id } });
  res.redirect('/videos');
});

app.get('/', (req, res) => res.redirect('/videos'));

sequelize.sync().then(() => {
  app.listen(3000, () => console.log('Porta 3000 ok'));
});