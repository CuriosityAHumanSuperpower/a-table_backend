////////////////////////////////////////////////////////////////////////////////////////////
//IMPORTS
////////////////////////////////////////////////////////////////////////////////////////////
const crypto = require('crypto');
const mongoose = require('mongoose');
const uniqueValidator = require('mongoose-unique-validator');
const validator = require('validator');
const bcrypt = require('bcrypt');

const ROLES = ['user', 'moderator', 'admin'];


/*const color = ["January", "February", "March", "April", "May", "June", "July"];

const random = Math.floor(Math.random() * months.length);
console.log(random, months[random]);*/

////////////////////////////////////////////////////////////////////////////////////////////
//FUNCTIONS
////////////////////////////////////////////////////////////////////////////////////////////

const encryptToken = token => {
	return crypto.createHash('sha256').update(token).digest('hex');
};

////////////////////////////////////////////////////////////////////////////////////////////
//SCHEMA
////////////////////////////////////////////////////////////////////////////////////////////
const userSchema = mongoose.Schema({
	//GENERAL DATA
	email : {
	    index: {
	      unique: true,
	      partialFilterExpression: { email: { $type: 'string' } },
	    },
		type : String, 
		required : true, 
		lowercase : true, 
		validate : [validator.isEmail, 'invalid email']
	},
	emailOld : {type : String, unique : true, lowercase : true, validate : [validator.isEmail, 'invalid email']},
	name : {type : String, required : true},
	pseudo : {type : String, required : true, unique : true, lowercase : true},
	color : {type : String, default : '#000000'},
	photo : String, 
	description : String,  

	//RECIPES
	recipesID : [{type : mongoose.Types.ObjectId, ref: 'Recipe'}], //RECIPES CREATED BY THE USER
	starsID : [{type : mongoose.Types.ObjectId, ref: 'Recipe'}], //RECIPES THAT THE USER LIKES
	followingID : [{type : mongoose.Types.ObjectId, ref: 'User'}], 
	followersID : [{type : mongoose.Types.ObjectId, ref: 'User'}], 

	//ADMIN DATA
	createdAt : {type : Date, default: Date.now, select: false},
	isActive : {type : Boolean, default : false, select : false },	//activate the user with email confimation //unactif account after 1 year without login

	//SECURITY
	role : {type : String, default : 'user' , enum: ROLES},
	password : {type : String, select: false, required : true, minlength : 8},
	passwordConfirmation : {
		type : String, 
		required : true, 
		validate : {
			// this only works on .save() not with update() 
			validator : function(el) {
				return el === this.password;
			}, 
			message : 'password and confirmation do not match'
		}
	},
	passwordChangedAt : {type : Date, default: Date.now},  
	passwordResetToken : String,
	passwordResetExpires : Date,
	accountActivationToken : String,
	accountActivationExpires : Date, 

	//GOOGLE
	googleID : String,
	isGoogleAccount : {type : Boolean, default : false}, 
});

userSchema.methods.correctPassword = async function(clientPassword, userPassword){
	return await bcrypt.compare(clientPassword, userPassword);
};

userSchema.methods.isTokenOutOfDate = async function(jwtTimestamp){
	if( this.passwordChangedAt ){
		const passwordChangedTimestamp = parseInt(this.passwordChangedAt.getTime()/1000, 10);
		return jwtTimestamp > passwordChangedTimestamp
	}
	return false
};

userSchema.methods.createPasswordResetToken = function(){
	const resetToken = crypto.randomBytes(32).toString('hex');
	this.passwordResetToken = encryptToken(resetToken);
	this.passwordResetExpires = Date.now() + 10*60*1000; //10 min
	return resetToken;
};

userSchema.methods.isPasswordTokenValid = async function(token){
	//INIT 
	let tokenCryted = encryptToken(token);
	//VERIFY IF A TOKEN TO RESET THE PASSWORD HAS BEEN CREATED
	if( !this.passwordResetExpires || !this.passwordResetToken ){
		return false;
	};
	//VERIFY IF THE TOKEN IS OUT OF DATE
	if( this.passwordResetExpires < Date.now() ){
		return false;
	};
	//VERIFY IF THE TOKEN IS VALID
	if( tokenCryted = this.passwordResetToken ){
		return true;
	}
	//ELSE 
	return false;
};

userSchema.methods.createAccountActivationToken = function(){
	const resetToken = crypto.randomBytes(32).toString('hex');
	this.accountActivationToken = encryptToken(resetToken);
	this.accountActivationExpires = Date.now() + 6*60*60*1000; //6h
	return resetToken;
};

userSchema.methods.isAccountActivationTokenValid = async function(token){
	//INIT 
	let tokenCryted = encryptToken(token);
	//VERIFY IF A TOKEN TO RESET THE PASSWORD HAS BEEN CREATED
	if( !this.accountActivationExpires || !this.accountActivationToken ){
		return false;
	};
	//VERIFY IF THE TOKEN IS OUT OF DATE
	if( this.accountActivationExpires < Date.now() ){
		return false;
	};
	//VERIFY IF THE TOKEN IS VALID
	if( tokenCryted = this.accountActivationToken ){
		return true;
	}
	//ELSE 
	return false;
};

userSchema
	//BEFORE SAVING CRYPT THE PASSWORD 
	.pre('save', async function(next){
		// IF NO PASSWORD MODIFICATION JUST SKIP 
		if(!this.isModified('password')) return next();
		this.password = await bcrypt.hash(this.password, 12);
		this.passwordConfirmation = undefined; 
		next();
	})	
	.pre('save', function(next){
		// IF NO PASSWORD MODIFICATION JUST SKIP 
		if(!this.isModified('password') || this.isNew) return next();
		this.passwordChangedAt = Date.now - 1000;
		next();
	})	
/*	.pre(/^find/, function(next){
		//FIND ONLY THE USERS THAT HAVE A isActive != false
		this.find({ isActive : {$ne : false}}); //{$ne : false}
		next();
	})*/
	//VERIFY IF FIELD ARE UNIQUE
	.plugin(uniqueValidator);

////////////////////////////////////////////////////////////////////////////////////////////
//EXPORT
////////////////////////////////////////////////////////////////////////////////////////////
module.exports = mongoose.model('User', userSchema);





////////////////////////////////////////////////////////////////////////////////////////////
//COMMENTS
////////////////////////////////////////////////////////////////////////////////////////////

//If an inserted document omits the _id field, the MongoDB driver automatically generates an ObjectId for the _id field.