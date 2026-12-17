const router = require('express').Router();
const auth = require('../middleware/auth'), a = require('../controllers/auth'), n = require('../controllers/notes');
router.post('/auth/register', a.register);
router.post('/auth/login', a.login);
router.get('/auth/profile', auth, a.profile);
router.route('/notes').all(auth).get(n.list).post(n.create);
router.route('/notes/:id').all(auth).get(n.get).put(n.update).delete(n.remove);
module.exports = router;
