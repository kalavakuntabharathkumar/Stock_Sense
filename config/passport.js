const LocalStrategy = require("passport-local").Strategy;
const bcrypt = require("bcryptjs");
const User = require("../models/User");
module.exports = passport => {
  passport.use(new LocalStrategy({ usernameField: "email" }, async (email, password, done) => {
    try {
      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user || !await bcrypt.compare(password, user.passwordHash)) return done(null, false, { message: "Invalid email or password" });
      return done(null, user);
    } catch (e) { done(e); }
  }));
  passport.serializeUser((user, done) => done(null, user.id));
  passport.deserializeUser(async (id, done) => { try { done(null, await User.findById(id)); } catch(e) { done(e); } });
};
