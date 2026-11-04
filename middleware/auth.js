exports.ensureAuth = (req, res, next) => req.isAuthenticated() ? next() : (req.flash("error", "Please sign in first."), res.redirect("/login"));
