import adminModel from "../models/adminModel.js"
import musicModel from "../models/musicModel.js"
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import path from "path"

const register = async(req,res)=>{
    try{
        const {username,email,password } = req.body

        if (!username ||!email || !password){
            return res.status(4000).json({success:false,message :"all Fields are required" })
        }

        const existaingUser = await adminModel.findOne({email})
        if(existaingUser){
            return res.status(4000).json({success:false,message:"user already exist"})
        }

        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(password,salt)

        const newUser = new adminModel({
            username,
            email,
            password:hashedPassword
        })
        await newUser.save()

        const token = jwt.sign({id:newUser._id },process.env.jwt_SECRET,{expiresIn:'7d'})

        res.cookie(token,{
            httpOnly :false,
            secure :false,
            sameSite : 'Max',
            maxAge : 7 * 24 * 60 * 1000
        })

        const userResponse = {
            id : newUser._id,
            username :newUser.username,
            email : newUser.email 
        }

        res.status(201).json({success:true,message:"Registered Succesfull",user : userResponse,token})
    }catch(error){
        console.log(error)
        res.status(500).json({success:false,message:'Interval server error'})
    }
}

const login = async(req,res)=>{
    try{
        const {email,password}=req. body

        if(!email ||!password){
            return res.status(400).json({success:false,message :"all Fields are required" })
        }

        const user = await adminModel.findOne({ email });
        if (!user) {
        return res.status(404).json({ success: false, message: "User not found" });
        }


        const isPasswordValid = await bcrypt.compare(password,user.password)
        if (!isPasswordValid){
            return res.status(401).json({success:false,message:"invalid Credentials"})
        }

        const token = jwt.sign({id:user._id },process.env.jwt_SECRET,{expiresIn:'7d'})

          res.cookie(token,{
            httpOnly :false,
            secure :false,
            sameSite : 'Max',
            maxAge : 7 * 24 * 60 * 1000
        })
        const userResponse = {
            id: user._id,
            username: user.username,
            email: user.email
            };

        res.status(200).json({success:true,message:"Login Successfull",user:userResponse,token})        

    }catch(error){
        console.log(error)
        console.log("BODY:", req.body);
        console.log("FILES:", req.files);
        res.status(500).json({success:false,message:'Interval server error'})
    }

}

// const uploadMusic = async(req,res)=>{
//     try {
//         const { title, artist } = req.body;
//         if (!title || !artist) {
//             return res.status(400).json({ success: false, message: "All fields are required" });
//         }
//     //    const musicFile = req.files.music?.[0];
//     //    const imageFile = req.files.image?.[0];
//        const musicFile = req.files?.music?.[0];
//        const imageFile = req.files?.image?.[0];

//         if (!musicFile || !imageFile) {
//         return res.status(400).json({ error: "Both music and image files are required." });
//         }

//         // const filePath = musicFile.path.replace(/\\/g, "/"); // Normalize path
//         // const imageFilePath = imageFile.path.replace(/\\/g, "/");

//         // if(!musicFile){
//         //     return res.status(400).json({success:false,message:"NO music files uploaded"})
//         // }

//         // if(!imageFile){
//         //     return res.status(400).json({success:false,message:"Image file is required"})
//         // }

//         const allowedExtensions =['.mp3', '.wav', '.jpg', '.jpeg', '.png', '.webp'];
//         const musicExt = path.extname(musicFile.originalname).toLowerCase()
//         const imageExt = path.extname(imageFile.originalname).toLowerCase()

//         if(!allowedExtensions.includes(musicExt) || !allowedExtensions.includes(imageExt)){
//             return res.status(400).json({success:false,message:"Invalid file type .only audio(.mp3.wav) and image(.jpg.jpeg.png)file are allowed."});
//         }

//         // const filePath = musicFile.path
//         // const imageFilePath = imageFile.path

//         const filePath = musicFile.path.replace(/\\/g, "/"); // Normalize path
//         const imageFilePath = imageFile.path.replace(/\\/g, "/");

//         const musicSchema = new mongoose.Schema({
//         title: String,
//         artist: String,
//         filePath: String,
//         imageFilePath: String
//         }, { timestamps: true });

//         // app.use("/uploads", express.static("uploads"));
//         app.use("/uploads", express.static("uploads"));

//         await music.save()
//         res.status(201).json({ success: true, message: "Music upload successful", music });
        
//     } catch (error) {
//         console.log(error)
//         console.log("BODY:", req.body);
//         console.log("FILES:", req.files);

//         res.status(500).json({ success: false, message: 'Internal server error' });
        
        
//     }

// }
 const uploadMusic = async (req, res) => {
  try {
    const { title, artist } = req.body;
    const musicFile = req.files?.music?.[0];
    const imageFile = req.files?.image?.[0];

    if (!title || !artist || !musicFile || !imageFile) {
      return res.status(400).json({ error: "Missing required fields or files." });
    }

    // Optional: Normalize paths
    const musicPath = musicFile.path.replace(/\\/g, "/");
    const imagePath = imageFile.path.replace(/\\/g, "/");

    // Save to DB or perform other logic
    const newSong = {
      title,
      artist,
      musicUrl: `/uploads/${musicFile.filename}`,
      imageUrl: `/uploads/${imageFile.filename}`
    };

    // Example: Save to MongoDB
    // await SongModel.create(newSong);

    return res.status(201).json({ message: "Song uploaded successfully", data: newSong });
  } catch (error) {
    console.error("Upload error:", error);
    return res.status(500).json({ error: "Server error during upload." });
  }
};

const getMusic = async(req,res)=>{
    try {
        const music = await musicModel.find()
        if (music.length === 0) {
            return res.json({ success: false, message: "No Songs Found" });
            }res.json({success:true,music})
        } catch (error) {
        console.log(error)
        res.status(500).json({success:false,message:'Interval server error'})
    }
}

 const deletMusic = async (req,res)=>{
    try {
        const {id} = req.params;

        const music = await musicModel.findByIdAndDelete(id)
        if(!music){
            return res.json({success:false,message:"music not found"})
        }
        res.status(200).json({success:true,message:"music Delete successfull",music})
        
    } catch (error) {
        console.log(error)
        res.status(500).json({success:false,message:'Interval server error'})
        
    }
    }
export {register,login,uploadMusic,getMusic,deletMusic}