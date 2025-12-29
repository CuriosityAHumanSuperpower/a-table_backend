export default catchAsync => {
	return (request, response, next, arg = {}) => {
		function_(request, response, next, arg).catch(next)};
};
