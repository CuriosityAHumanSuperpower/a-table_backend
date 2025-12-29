////////////////////////////////////////////////////////////////////////////////////////////
//IMPORTS
////////////////////////////////////////////////////////////////////////////////////////////

//MIDDLEWARES
//===========
import catchAsync from '/catchAsync';
import { subObjectFromKeyList } from './subObjectFromKeyList.mjs';

//CLASSES
//=======
const error_ = require('../middlewares/error');
		
////////////////////////////////////////////////////////////////////////////////////////////
//EXPORTS
////////////////////////////////////////////////////////////////////////////////////////////

exports.create = (model, keys = false) => catchAsync ( async ( request, response, next ) => { //values is an JSON
	//GET FIELDS TO BE MODIFICATED
	const jsonObject = subObjectFromKeyList.extract( request.body, keys );
	delete jsonObject._id;
	//NEW OBJECT
	const object = new model({ ...jsonObject });
	//SAVE
	results = await object.save();
	//ON ERRORS
/* 	if(!results){
		return next(new error_('Creation failed', 400));
	} */
	//RESPONSE
	response.status(200).json({message : 'Created' , status : 'success', results : results._id})
});


exports.delete = model => catchAsync ( async ( request, response, next ) => {
	//DELETE
	const results = await model.deleteOne({_id : request.params.id})
	//ON ERRORS
/* 	if(!results){
		return next(new error_('ID not found', 404));
	}; */
	//RESPONSE 
	response.status(204).json({message : 'deleted', status : 'success'})
});

exports.modify = (model, keys = false) => catchAsync ( async ( request, response, next ) => {
	//GET FIELDS TO BE MODIFICATED
	const jsonObject = subObjectFromKeyList.extract( request.body, keys );
	//UPDATE
	const results = await model.updateOne({ _id: request.params.id },{ ...jsonObject }, {runValidators : true, context: 'query'});
	//ON ERRORS
/* 	if(!results){
		return next(new error_('ID not found', 404));
	}; */
	//RESPONSE 
	response.status(200).json({message : 'updated' , status : 'success', results : results._id })
});

exports.getOneByID = (model, selection = false) => catchAsync ( async ( request, response, next ) => {
	//VARS
	const findings = await model.findById( request.params.id );
	//ON ERRORS
/* 	if(!findings){
		return next(new error_('ID not found', 404));
	}; */
	//GET RESULTS  
	const results = selection === false ? findings : findings.select( selection );
	//RESPONSE 
	response.status(200).json({results, status : 'success'})
});

exports.getAll = (model, selection = false) => catchAsync ( async ( request, response, next ) => { 
	//VARS
	const findings = await model.find();
	//ON ERRORS
/* 	if(!findings){
		return next(new error_('ID not found', 404));
	}; */
	//GET RESULTS  
	const results = selection === false ? findings : findings.select( selection );
	//RESPONSE 
	response.status(200).json({results, status : 'success'})
});

exports.filter = (model, filters, selection = false) => catchAsync ( async ( request, response, next ) => { 
	const findings = await model.filter( filters );	
	//ON ERRORS
/* 	if(!findings){
		return next(new error_('No results for thoses filters found', 404));
	}; */
	//GET RESULTS  
	const results = selection === false ? findings : findings.select( selection );	
	//RESPONSE 
	response.status(200).json({results, status : 'success'})
});