import express from "express";
import { MongoClient, ObjectId } from "mongodb";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
const port = 3000;

app.use(express.json());

const client = new MongoClient(process.env.MONGO_URI);
let empleadosCollection;

// Conectar a MongoDB y guardar la colección
async function conectarDB() {
  try {
    await client.connect();
    console.log("Conectado a MongoDB ✅");
    const db = client.db("empresa");
    empleadosCollection = db.collection("empleados");
  } catch (err) {
    console.error(err);
  }
}

conectarDB();

// ----------------- RUTAS CRUD -----------------

// Crear un empleado
app.post("/empleados", async (req, res) => {
  try {
    const empleado = req.body;
    const result = await empleadosCollection.insertOne(empleado);
    res.status(201).json({ mensaje: "Empleado creado", id: result.insertedId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Obtener todos los empleados
app.get("/empleados", async (req, res) => {
  try {
    const empleados = await empleadosCollection.find().toArray();
    res.json(empleados);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Obtener un empleado por ID
app.get("/empleados/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const empleado = await empleadosCollection.findOne({ _id: new ObjectId(id) });
    if (!empleado) return res.status(404).json({ mensaje: "Empleado no encontrado" });
    res.json(empleado);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Actualizar un empleado
app.put("/empleados/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const updateData = { $set: req.body };
    const result = await empleadosCollection.updateOne({ _id: new ObjectId(id) }, updateData);
    res.json({ mensaje: "Empleado actualizado", modificado: result.modifiedCount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Eliminar un empleado
app.delete("/empleados/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const result = await empleadosCollection.deleteOne({ _id: new ObjectId(id) });
    res.json({ mensaje: "Empleado eliminado", eliminado: result.deletedCount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ----------------- INICIAR SERVIDOR -----------------
app.listen(port, () => {
  console.log(`Servidor escuchando en http://localhost:${port}`);
});
