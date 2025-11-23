import jwt from 'jsonwebtoken';
import { User } from '../models/user.js';

export const registerUser= async(req,res,next)=>{
    try{
        const {username,password}=req.body;
        const userExist=await User.findOne({username});

        if(userExist) return res.status(400).json({message:"Username already exist"});

        const user = await User.create({username,password});
        res.status(200).json({message:"Account created susscessfully"});
    }
    catch(err)
    {
        next(err);
    }
};

export const loginUser = async (req, res, next) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });

    if (user && await user.matchPassword(password)) {
      const token = jwt.sign(
        { id: user._id },
        process.env.JWT_SECRET,
        { expiresIn: '1h' }
      );
      res.json({ token });
    } else {
      res.status(401).json({ message: 'Invalid credentials' });
    }
  } catch (err) {
    next(err);
  }
};
