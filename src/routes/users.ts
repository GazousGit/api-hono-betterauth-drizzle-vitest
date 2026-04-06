import { Hono } from 'hono'
import * as usersController from '../controllers/users.controller.js'

const router = new Hono()

router.get('/', usersController.getAllUsers)
router.get('/:id', usersController.getUserById)
router.post('/', usersController.createUser)
router.put('/:id', usersController.updateUser)
router.patch('/:id', usersController.patchUser)
router.delete('/:id', usersController.deleteUser)

export default router
