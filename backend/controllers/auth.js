const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User'); // Importamos el modelo de usuario

/**
 * Registra un nuevo usuario.
 */
exports.register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // 1. Validación básica de campos
        if (!name || !email || !password) {
            return res.status(400).json({ error: 'Todos los campos (nombre, email, contraseña) son obligatorios' });
        }

        // 2. Verificar si el usuario ya existe
        const existingUser = await User.findByEmail(email);
        if (existingUser) {
            return res.status(400).json({ error: 'El email ya está registrado' });
        }

        // 3. Hashear la contraseña
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 4. Crear el usuario en la DB
        const newUser = await User.create(name, email.toLowerCase(), hashedPassword);

        // 5. Generar el payload del JWT (excluir la contraseña)
        const payload = {
            user: {
                id: newUser.id,
                email: newUser.email,
            }
        };

        // 6. Firmar el token
        jwt.sign(
            payload,
            process.env.JWT_SECRET, // Secreto definido en .env
            { expiresIn: '1h' }, // Token expira en 1 hora
            (err, token) => {
                if (err) throw err;
                // Respuesta exitosa
                res.status(201).json({ 
                    success: true,
                    message: 'Registro exitoso',
                    token, 
                    user: { id: newUser.id, name: newUser.name, email: newUser.email }
                });
            }
        );

    } catch (error) {
        console.error('Error en el registro:', error.message);
        res.status(500).json({ error: 'Error interno del servidor durante el registro' });
    }
};

/**
 * Autentica un usuario y genera un token JWT.
 */
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. Validación básica de campos
        if (!email || !password) {
            return res.status(400).json({ error: 'Email y contraseña son obligatorios' });
        }

        // 2. Buscar usuario por email (incluye la contraseña hasheada)
        const user = await User.findByEmail(email.toLowerCase());
        if (!user) {
            return res.status(400).json({ error: 'Credenciales inválidas' });
        }

        // 3. Comparar contraseña
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ error: 'Credenciales inválidas' });
        }

        // 4. Generar el payload del JWT
        const payload = {
            user: {
                id: user.id,
                email: user.email,
            }
        };

        // 5. Firmar el token
        jwt.sign(
            payload,
            process.env.JWT_SECRET,
            { expiresIn: '1h' },
            (err, token) => {
                if (err) throw err;
                
                // Excluir la contraseña de la respuesta
                const { password, ...userWithoutPassword } = user;

                // Respuesta exitosa
                res.json({ 
                    success: true,
                    message: 'Inicio de sesión exitoso',
                    token, 
                    user: userWithoutPassword 
                });
            }
        );

    } catch (error) {
        console.error('Error en el login:', error.message);
        res.status(500).json({ error: 'Error interno del servidor durante el inicio de sesión' });
    }
};
