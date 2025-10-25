import { Request, Response } from 'express';
import * as jwt from 'jsonwebtoken';
import { User } from '../models/User';
import { jwtConfig } from '../config/jwt';
import { 
  validateDPI, 
  validateEmail, 
  validatePassword, 
  validateCollegiateNumber 
} from '../utils/validators';

export const register = async (req: Request, res: Response) => {
  try {
    const { 
      collegiateNumber, 
      fullName, 
      email, 
      dpi, 
      birthDate, 
      password 
    } = req.body;

    // Validaciones
    if (!validateCollegiateNumber(collegiateNumber)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Número de colegiado inválido' 
      });
    }

    if (!validateDPI(dpi)) {
      return res.status(400).json({ 
        success: false, 
        message: 'DPI debe tener 13 dígitos' 
      });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Correo electrónico inválido' 
      });
    }

    if (!validatePassword(password)) {
      return res.status(400).json({ 
        success: false, 
        message: 'La contraseña debe tener al menos 8 caracteres' 
      });
    }

    // Verificar si el usuario ya existe
    const existingUser = await User.findOne({
      $or: [
        { collegiateNumber },
        { email },
        { dpi: dpi.replace(/\s/g, '') }
      ]
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'El número de colegiado, DPI o correo ya están registrados'
      });
    }

    // Crear nuevo usuario
    const user = new User({
      collegiateNumber,
      fullName,
      email: email.toLowerCase(),
      dpi: dpi.replace(/\s/g, ''),
      birthDate: new Date(birthDate),
      password,
      role: 'voter'
    });

    await user.save();

    res.status(201).json({
      success: true,
      message: 'Usuario registrado exitosamente'
    });

  } catch (error) {
    console.error('Error en registro:', error);
    res.status(500).json({
      success: false,
      message: 'Error al registrar usuario'
    });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { collegiateNumber, dpi, birthDate, password } = req.body;

    // Validar campos requeridos
    if (!collegiateNumber || !dpi || !birthDate || !password) {
      return res.status(400).json({
        success: false,
        message: 'Todos los campos son obligatorios'
      });
    }

    // Buscar usuario
    const user = await User.findOne({ 
      collegiateNumber,
      dpi: dpi.replace(/\s/g, '')
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas'
      });
    }

    // Verificar fecha de nacimiento
    const userBirthDate = new Date(user.birthDate).toISOString().split('T')[0];
    const providedBirthDate = new Date(birthDate).toISOString().split('T')[0];

    if (userBirthDate !== providedBirthDate) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas'
      });
    }

    // Verificar contraseña
    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas'
      });
    }

    // Verificar si el usuario está activo
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Usuario inactivo. Contacte al administrador'
      });
    }

    // Generar JWT
   // const token = jwt.sign(
   //   { 
   //     id: user._id.toString(), 
   //     role: user.role 
   //   },
   //   jwtConfig.secret,
   //   { expiresIn: jwtConfig.expiresIn }
   // );

    const payload = { id: 123 };
    const secret: jwt.Secret = "miSecreto";

    const token = jwt.sign(payload, secret, { expiresIn: "1h" });


    res.json({
      success: true,
      message: 'Inicio de sesión exitoso',
      token,
      user: {
        id: user._id,
        collegiateNumber: user.collegiateNumber,
        fullName: user.fullName,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({
      success: false,
      message: 'Error al iniciar sesión'
    });
  }
};

export const verifyToken = async (req: Request, res: Response) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No se proporcionó token'
      });
    }

    const decoded = jwt.verify(token, jwtConfig.secret) as { id: string; role: string };
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    res.json({
      success: true,
      user: {
        id: user._id,
        collegiateNumber: user.collegiateNumber,
        fullName: user.fullName,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Token inválido o expirado'
    });
  }
};
