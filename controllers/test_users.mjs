import escapeHtml from 'escape-html'; //TO BE DELETED

export default {
    list: function(req, res){
      res.send('user list');
    },
  
    get: function(req, res){
      res.send('user ' +  escapeHtml(req.params.uid))
    },
  
    delete: function(req, res){
      res.send('delete users');
    }
  };