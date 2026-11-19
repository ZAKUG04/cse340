
const flash = (req, res, next) => {
    if (!req.session) {
        return next();
    }

    req.flash = (type, message) => {
        if (!req.session.flash) {
            req.session.flash = {};
        }

        if (!req.session.flash[type]) {
            req.session.flash[type] = [];
        }

        req.session.flash[type].push(message);
    };

    res.locals.flash = req.session.flash || {};

    req.session.flash = {};

    next();
};

export default flash;
