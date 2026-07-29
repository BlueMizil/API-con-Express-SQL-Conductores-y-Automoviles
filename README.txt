Actividad 2 — API con Express + SQL: Conductores y Automóviles

#1. Importar la base de datos (yo uso Supabase)
- Entra a tu proyecto de Supabase -> SQL Editor.
- Pega y ejecuta el contenido de `actividad2.sql` (crea las tablas `conductores`
   y `automoviles` con sus datos de ejemplo).

#2. Backend (para iniciar el servidor)
°- Abrir New Terminal en VSC y escribir lo siguiente:
°- cd backend (para ubicar la terminal en nuestra carpeta de backend donde se encuentan los json, env y server.js)
°- npm install

-Levantar el servidor:

°- npm start

Debería mostrar: `Servidor corriendo en http://localhost:3000`

#3. Frontend
Pegar en el navegador el siguiente link: http://localhost:3000.

#4. Endpoints disponibles
- `GET /conductores`
- `GET /automoviles`
- `GET /conductoressinauto?edad=30`
- `GET /solitos`
- `GET /auto?patente=HXJH55`
- `GET /auto?iniciopatente=H`