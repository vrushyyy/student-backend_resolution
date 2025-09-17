import { Router } from 'express';
import { registerStudent, getStudents, updateStudent, deleteStudent } from '../controllers/studentController';
import { loginStudent, signupStudent } from '../controllers/authController';

const router = Router();

// --- Auth Routes ---
router.post('/signup', signupStudent);
router.post('/login', loginStudent);

router.post('/register', registerStudent);
router.get('/students', getStudents);
router.put('/:id', updateStudent);
router.delete('/:id', deleteStudent);

export default router;
