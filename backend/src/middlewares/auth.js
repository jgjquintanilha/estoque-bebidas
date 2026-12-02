export function authStub(req, _res, next) {
  req.user = { uid: null, email: null, perfil: 'admin' };
  next();
}