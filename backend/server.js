const path = require('path');
require('dotenv').config();
const express = require('express');
const pool = require('./db');

const app = express();


const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'frontend')));

app.get('/conductores', async (req, res) => {
  try {
    const resultado = await pool.query('SELECT * FROM conductores ORDER BY nombre');
    res.status(200).json(resultado.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al consultar conductores' });
  }
});

app.get('/automoviles', async (req, res) => {
  try {
    const resultado = await pool.query('SELECT * FROM automoviles ORDER BY patente');
    res.status(200).json(resultado.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al consultar automoviles' });
  }
});

app.get('/conductoressinauto', async (req, res) => {
  const { edad } = req.query;

  if (edad === undefined) {
    return res.status(400).json({ error: 'Falta el parametro "edad" en la URL' });
  }

  const edadNumero = Number(edad);
  if (Number.isNaN(edadNumero)) {
    return res.status(400).json({ error: 'El parametro "edad" debe ser un numero' });
  }

  try {
    const consulta = `
      SELECT c.nombre, c.edad
      FROM conductores c
      LEFT JOIN automoviles a ON a.nombre_conductor = c.nombre
      WHERE a.patente IS NULL AND c.edad < $1
      ORDER BY c.edad
    `;
    const resultado = await pool.query(consulta, [edadNumero]);
    res.status(200).json(resultado.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al consultar conductores sin auto' });
  }
});

app.get('/solitos', async (req, res) => {
  try {
    const conductoresSinAuto = await pool.query(`
      SELECT c.nombre, c.edad
      FROM conductores c
      LEFT JOIN automoviles a ON a.nombre_conductor = c.nombre
      WHERE a.patente IS NULL
      ORDER BY c.nombre
    `);

    const automovilesSinConductor = await pool.query(`
      SELECT a.marca, a.patente, a.nombre_conductor
      FROM automoviles a
      LEFT JOIN conductores c ON c.nombre = a.nombre_conductor
      WHERE c.nombre IS NULL
      ORDER BY a.patente
    `);

    res.status(200).json({
      conductoresSinAuto: conductoresSinAuto.rows,
      automovilesSinConductor: automovilesSinConductor.rows,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al consultar solitos' });
  }
});

app.get('/auto', async (req, res) => {
  const { patente, iniciopatente } = req.query;

  try {
    if (patente) {
      const consulta = `
        SELECT a.marca, a.patente, a.nombre_conductor, c.edad
        FROM automoviles a
        LEFT JOIN conductores c ON c.nombre = a.nombre_conductor
        WHERE a.patente = $1
      `;
      const resultado = await pool.query(consulta, [patente]);

      if (resultado.rows.length === 0) {
        return res.status(404).json({ error: `No existe un automovil con patente ${patente}` });
      }
      return res.status(200).json(resultado.rows[0]);
    }

    if (iniciopatente) {
      const consulta = `
        SELECT a.marca, a.patente, a.nombre_conductor, c.edad
        FROM automoviles a
        LEFT JOIN conductores c ON c.nombre = a.nombre_conductor
        WHERE a.patente ILIKE $1
        ORDER BY a.patente
      `;
     
      const patron = `${iniciopatente}%`;
      const resultado = await pool.query(consulta, [patron]);
      return res.status(200).json(resultado.rows);
    }

    return res.status(400).json({
      error: 'Debes indicar el parametro "patente" o "iniciopatente" en la URL',
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al consultar el automovil' });
  }
});

app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
