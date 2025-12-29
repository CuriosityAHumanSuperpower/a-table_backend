import escapeHtml from 'escape-html'; //TO BE DELETED

export default {
    list: function(req, res){
      res.send('user ' + escapeHtml(req.params.uid) + '\'s pets')
    },
  
    delete: function(req, res){
      res.send('delete ' + escapeHtml(req.params.uid) + '\'s pet ' + escapeHtml(req.params.pid))
    }
  };