import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import axios from 'axios';


// cargar variables de entorno desde el archivo .env`
dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// configurar CORS para aceptar solo peticiones de nuestro frontend
app.use(cors({
    origin: process.env.FRONTEND_URL, 
    methods: ['GET']
}));

app.use(express.json());

// endpoint de salud para verificar que el backend proxy esta funcionando
app.get('/api/health', (req, res) => {
    res.json({ status: 'Proxy Backend funcionando y seguro' });
});

app.get('/api/books', async (req, res) => {
    try {
        // tomamos el subject de la query string, o usamos 'programming' por defecto
        const subject = req.query.subject || 'programming'; 
        
        // armamos la URL de la API externa usando la variable de entorno para la base URL
        const apiUrl = `${process.env.OPEN_LIBRARY_BASE_URL}/subjects/${subject}.json`;

        // hacemos la petición a la API externa usando axios
        const response = await axios.get(apiUrl);

        // devolvemos solo los datos necesarios al frontend, en este caso el arreglo de libros dentro de 'works'
        res.json({
            success: true,
            data: response.data.works // works contiene el arreglo de libros
        });

    } catch (error) {
        console.error("Error al consultar la API externa:", error);
        res.status(500).json({ 
            success: false, 
            message: 'Error al comunicarse con la API de Open Library' 
        });
    }
});

app.listen(PORT, () => {
    console.log(`Servidor proxy corriendo en http://localhost:${PORT}`);
});

