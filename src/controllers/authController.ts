import { Request, Response } from "express";
import Student from "../models/student";
import { encryptLevel2, decryptLevel2 } from "../utils/crypto";
import CryptoJS from "crypto-js";


const decryptBothLevels = (doubleEncryptedData: string): any => {
  try {
    
    const level1Encrypted = decryptLevel2(doubleEncryptedData);
    const FRONTEND_KEY = "frontend-secret-key-level1-32chars";
    const bytes = CryptoJS.AES.decrypt(level1Encrypted, FRONTEND_KEY);
    const decryptedJson = bytes.toString(CryptoJS.enc.Utf8);

    return JSON.parse(decryptedJson);
  } catch (error) {
    throw new Error("Failed to decrypt both levels");
  }
};


export const signupStudent = async (req: Request, res: Response) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const students = await Student.find();
    for (const student of students) {
      try {
        if (student.payload) {
          const studentObj = decryptBothLevels(student.payload);
          if (studentObj.email === email) {
            return res.status(400).json({ error: "User already exists" });
          }
        }
      } catch {
        continue;
      }
    }

    const FRONTEND_KEY = "frontend-secret-key-level1-32chars";
    const level1Encrypted = CryptoJS.AES.encrypt(
      JSON.stringify({ email, password, name }),
      FRONTEND_KEY
    ).toString();

    const finalEncryptedPayload = encryptLevel2(level1Encrypted);

    const newStudent = new Student({ payload: finalEncryptedPayload });
    await newStudent.save();

    res.status(201).json({
      message: "Signup successful with 2-level encryption",
      student: { id: newStudent._id, email },
    });
  } catch (error) {
    console.error("❌ Signup error:", error);
    res.status(500).json({ error: "Signup failed" });
  }
};


export const loginStudent = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    console.log("🔐 Login attempt with 2-level decryption:", {
      email,
      password: "***",
    });

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }


    const students = await Student.find();
    console.log(`🔍 Checking ${students.length} students with 2-level encryption`);

    let foundStudent = null;


    for (const student of students) {
      try {
        if (student.payload) {
          console.log("🔓 Decrypting both levels for student:", student._id);

          const studentObj = decryptBothLevels(student.payload);

          console.log("✅ Successfully decrypted student data for comparison");

          if (studentObj.email === email && studentObj.password === password) {
            foundStudent = {
              id: student._id,
              ...studentObj,
            };
            console.log("🎉 Login match found!");
            break;
          }
        }
      } catch (err) {
        console.error(`❌ Failed to decrypt student ${student._id}:`, err);
        continue;
      }
    }

    if (!foundStudent) {
      console.log("❌ No matching student found");
      return res.status(401).json({ error: "Invalid email or password" });
    }


    const { password: _, ...studentWithoutPassword } = foundStudent;

    console.log("✅ Login successful with 2-level decryption");

    res.json({
      message: "Login successful with 2-level encryption",
      student: studentWithoutPassword,
    });
  } catch (error) {
    console.error("❌ Login error:", error);
    res.status(500).json({ error: "Login failed" });
  }
};
