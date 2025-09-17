import { Request, Response } from "express";
import Student from "../models/student"
import { encryptLevel2, decryptLevel2 } from "../utils/crypto";

export const registerStudent = async (req: Request, res: Response) => {
  try {
    const { payload } = req.body; 
    
    console.log('📥 Received Level 1 encrypted data from frontend');
    
    if (!payload) {
      return res.status(400).json({ error: "Payload is missing" });
    }

    const doubleEncryptedPayload = encryptLevel2(payload);
    console.log('🔐 Applied Level 2 encryption, ready to store in DB');

    const student = new Student({ payload: doubleEncryptedPayload });
    await student.save();

    console.log('✅ Student saved with 2-level encryption');
    res.status(201).json({ 
      id: student._id, 
      message: "Student registered with 2-level encryption",
      createdAt: student.createdAt 
    });
  } catch (error) {
    console.error('❌ Registration error:', error);
    res.status(500).json({ error: "Failed to register student" });
  }
};

// GET → Fetch Students
export const getStudents = async (req: Request, res: Response) => {
  try {
    const students = await Student.find();
    console.log(`📤 Fetching ${students.length} students from database`);
    
    const processedStudents = students.map((student) => {
      try {
        if (student.payload) {
        
          const level1EncryptedData = decryptLevel2(student.payload);
          console.log('🔓 Applied Level 2 decryption, sending Level 1 encrypted data to frontend');
          
          return {
            id: student._id,
            payload: level1EncryptedData,
            createdAt: student.createdAt,
          };
        } else {
          console.warn('⚠️ Student has no payload:', student._id);
          return {
            id: student._id,
            payload: null,
            createdAt: student.createdAt,
          };
        }
      } catch (error) {
        console.error(`❌ Failed to decrypt student ${student._id}:`, error);
        return {
          id: student._id,
          payload: null,
          error: 'Decryption failed',
          createdAt: student.createdAt,
        };
      }
    });

    console.log('✅ Sending students with Level 1 encryption to frontend');
    res.json(processedStudents);
  } catch (error) {
    console.error('❌ Fetch error:', error);
    res.status(500).json({ error: "Failed to fetch students" });
  }
};

// PUT → Update Student
export const updateStudent = async (req: Request, res: Response) => {
  try {
    const { payload } = req.body; 
    const { id } = req.params;

    if (!payload) {
      return res.status(400).json({ error: "Payload is missing" });
    }

    console.log('📝 Updating student with 2-level encryption');
    
    const doubleEncryptedPayload = encryptLevel2(payload);

    const updatedStudent = await Student.findByIdAndUpdate(
      id,
      { payload: doubleEncryptedPayload },
      { new: true }
    );

    if (!updatedStudent) {
      return res.status(404).json({ error: "Student not found" });
    }

    console.log('✅ Student updated with 2-level encryption');
    res.json({ 
      id: updatedStudent._id, 
      message: "Student updated successfully",
      updatedAt: new Date()
    });
  } catch (error) {
    console.error('❌ Update error:', error);
    res.status(500).json({ error: "Failed to update student" });
  }
};

// DELETE → Remove Student
export const deleteStudent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const student = await Student.findByIdAndDelete(id);

    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }

    console.log('🗑️ Student deleted successfully');
    res.json({ message: "Student deleted successfully", id });
  } catch (error) {
    console.error('❌ Delete error:', error);
    res.status(500).json({ error: "Failed to delete student" });
  }
};