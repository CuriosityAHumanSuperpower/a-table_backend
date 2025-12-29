export function subObjectFromKeyList(obj, keys) {
	if(keys === false){
		return obj;
	}; 
	return keys.reduce((newObj, key) => {
		if (obj.hasOwnProperty(key)) {
			newObj[key] = obj[key];
		}
		return newObj;
	}, {});
}