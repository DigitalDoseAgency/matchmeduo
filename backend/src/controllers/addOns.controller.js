import { AddOns } from "../models/addOns.model.js";

export const createAddOn=async (req,res)=>{
    try {
        
        const {name,price}=req.body;
        const addOn=new AddOns({name,price});
        await addOn.save();
        res.status(201).json({message: "AddOns created successfully",data:addOn});
    } catch (error) {
        res.status(500).json({message:error.message});
    }
}
export const getAllAddOns=async (req,res)=>{
    try {
        const addOns=await AddOns.find();
        res.status(200).json({message: "AddOns fetched successfully",data:addOns});
    } catch (error) {
        res.status(500).json({message:error.message});
    }
}
export const deleteAddOn=async (req,res)=>{
    try {
        const {id}=req.params;
        const addOn=await AddOns.findByIdAndDelete(id);
        res.status(200).json({message: "AddOn deleted successfully",data:addOn});
    } catch (error) {
        res.status(500).json({message:error.message});
    }
}
export const updateAddOn=async (req,res)=>{
    try {
        const {id}=req.params;
        const addOn=await AddOns.findByIdAndUpdate(id,req.body,{new:true});
        res.status(200).json({message: "AddOn updated successfully",data:addOn});
    } catch (error) {
        res.status(500).json({message:error.message});
    }
}