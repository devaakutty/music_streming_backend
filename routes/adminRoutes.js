import express from 'express'
import { deletMusic, getMusic, login, register, uploadMusic } from '../controllers/adminController.js'
import upload from '../middleware/multer.js'

const adminRouter = express.Router()

adminRouter.post('/register',register)
adminRouter.post('/login',login)
adminRouter.post('/add-music',upload.fields([{name:'music',maxCount:1},{name:'image',maxCount:1}]),uploadMusic)
adminRouter.get('/getMusic',getMusic)
adminRouter.delete('/delete-music/:id',deletMusic)

export default adminRouter  