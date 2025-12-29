/**
 * Module dependencies.
 */
import mongoose from 'mongoose';

/**
 * MongoDB Schema 
 */

const schema = mongoose.Schema({
	//DATE

	createdAt : {
		type : Date, 
		default: Date.now},

	//RECIPE GLOBAL DESCRIPTION

	name : {
		type : String, 
		required : true, 
		max: 20 },

	description : [{
		type : String, //each element is a step
		required : true, 
		max: 500 
	}],

	ingredientsID : [{
			ingredient : {
				type : mongoose.Schema.Types.ObjectId, 
				ref: 'ingredient', 
				required : true
			},
			quantity : {
				type : Number, 
				required : true 
			}
	}],

	guests : {
		type : Number, 
		required : true
	},

	tagsID : [{
			type : mongoose.Schema.Types.ObjectId, 
			ref: 'tag',
			required : true
	}],

	suggestions : { 
		type : [{
			type : String, 
			max: 500
		}] 
	},

	createdBy : {
		type : mongoose.Schema.Types.ObjectId,
		ref : 'user',
		required : true
	},

	//TIMES

	peparationTime : {
		type : Number, 
		required : true
	}, //unit : min

	cookingTime : {
		type : Number, 
		required : true
	}, //unit : min

	restingTime : {
		type : Number, 
		required : true
	}, //unit : min

	//PUBLISHING

	isPublic : {
		type : Boolean, 
		default : true 
	},

	isActive : {
		type : Boolean, 
		default : true, 
	},

	//USERS THAT LIKE THIS RECIPE
	likeID : [{
		type : mongoose.Types.ObjectId, 
		ref: 'user', 
		select : ['name']
	}], 
}); 

/**
 * Module 
 */
export default mongoose.model('recipe', schema);
